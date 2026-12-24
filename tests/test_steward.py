import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from fastapi.testclient import TestClient
from backend.main import create_app
from backend.douyin_cli import normalize
from backend.ai import ProviderError


class StudioTools(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.client = TestClient(create_app(Path(tmp.name) / "test.db"))
        self.client.__enter__()
        self.addCleanup(self.client.__exit__, None, None, None)
        self.client.app.state.store.replace({
            "workspaces": [{"id": "w", "channel": "抖音"}],
            "chat": [{"from": "我", "text": "私有访谈"}],
            "activeMemory": [{"scope": "通用", "text": "先举例"}, {"scope": "仅提炼", "text": "内部"}],
            "douyinBatch": {"days": 30, "rows": [{"title": "甲", "views": 100}, {"title": "乙", "views": 120}]}
        }, 0)

    def test_columns(self):
        rows, _ = normalize({"VideoList": [{"ItemId": 1234567890123456789, "Statistics": {"PlayCount": 0,
                                                                           "DiggCount": "13"}}]})
        self.assertEqual(rows[0]["itemId"], "1234567890123456789")
        self.assertEqual(rows[0]["views"], 0)
        self.assertEqual(rows[0]["likes"], 13)
        self.assertIsNone(rows[0]["saves"])

    @patch("backend.douyin_cli.run_cli")
    def test_login_and_sync(self, cli):
        cli.return_value = {"status": "success", "access_token": "hidden"}
        login = self.client.post("/api/douyin-cli/login/begin")
        self.assertEqual(login.json(), {"ready": True})
        cli.side_effect = [{"data": {"list": [{"aweme_id": "123", "desc": "测试"}]}},
                           {"open_id": "abcdef12345", "logged_in": True}]
        res = self.client.post("/api/douyin-cli/videos?days=7").json()
        self.assertEqual(res["account"], "12345")
        self.assertEqual(len(res["rows"]), 1)
        self.assertNotIn("abcdef", str(res))
        self.assertEqual(self.client.post("/api/douyin-cli/videos?days=100").status_code, 422)

    @patch("backend.steward.chat")
    def test_native_calls(self, chat):
        chat.return_value = {"tool_calls": [{"function": {"name": name}} for name in ("account_snapshot", "interview", "write")]}
        res = self.client.post("/api/steward/ask", json={"workspace": "w", "question": "播放总数是多少",
                                                       "scopes": ["account_snapshot"]}).json()
        self.assertEqual(res["mode"], "模型工具调用")
        self.assertIn("合计 220", res["text"])
        self.assertNotIn("私有访谈", str(res))
        self.assertEqual(len(res["sources"]), 1)

    @patch("backend.steward.chat")
    def test_fallback_scopes(self, chat):
        chat.side_effect = [ProviderError("模型服务返回 HTTP 400"), {"content": "示例"}]
        res = self.client.post("/api/steward/ask", json={"workspace": "w", "question": "我的表达",
                                                       "scopes": ["ip_style"]}).json()
        self.assertEqual(res["mode"], "本地只读查询")
        self.assertIn("先举例", str(res))
        self.assertNotIn("内部", str(res))
        self.assertNotIn("私有访谈", str(chat.call_args))

    @patch("backend.steward.chat")
    def test_message_chain(self, chat):
        chat.side_effect = [{"tool_calls": [{"id": "call_1", "type": "function", "function": {
            "name": "compare_groups", "arguments": "{}"}}]}, {"content": "没有样本"}]
        res = self.client.post("/api/steward/ask", json={"workspace":"w","question":"复盘","scopes":["compare_groups"]})
        self.assertEqual(res.json()["text"], "没有样本")
        msg = chat.call_args.args[1][-1]
        self.assertEqual(msg["tool_call_id"], "call_1")
        self.assertEqual(json.loads(msg["content"])["纳入"], 0)

