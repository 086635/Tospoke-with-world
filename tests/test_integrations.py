import os
import unittest
from datetime import UTC, datetime, timedelta
from unittest.mock import patch

import httpx
from fastapi import FastAPI
from fastapi.testclient import TestClient

from backend.integrations import router


def client_for(handler):
    return httpx.Client(transport=httpx.MockTransport(handler))


class IntegrationsTests(unittest.TestCase):
    def setUp(self):
        app = FastAPI()
        app.include_router(router)
        self.client = TestClient(app)

    def test_search_checks_window_and_keeps_public_source(self):
        now = datetime.now(UTC)
        recent = (now - timedelta(hours=2)).strftime("%a, %d %b %Y %H:%M:%S GMT")
        expired = (now - timedelta(hours=30)).strftime("%a, %d %b %Y %H:%M:%S GMT")

        def handler(req):
            self.assertEqual(req.url.host, "news.google.com")
            self.assertIn("代理工作流", req.url.params["q"])
            rss = f"""<rss><channel>
                <item><title>匹配的来源</title><link>https://example.org/news</link>
                    <pubDate>{recent}</pubDate><source>示例媒体</source></item>
                <item><title>太旧</title><link>https://example.org/old</link>
                    <pubDate>{expired}</pubDate></item>
                <item><title>缺少可访问的来源</title><link>javascript:alert(1)</link>
                    <pubDate>{recent}</pubDate></item>
            </channel></rss>"""
            return httpx.Response(200, content=rss.encode())

        transport = client_for(handler)
        with patch.dict(os.environ, {"YOULIAO_BRAVE_API_KEY": ""}), patch(
            "backend.integrations.httpx.Client", return_value=transport
        ):
            response = self.client.get("/api/integrations/search", params={"q": "代理工作流", "hours": 24})
        self.assertEqual(response.status_code, 200, response.text)
        self.assertEqual([row["title"] for row in response.json()["results"]], ["匹配的来源"])

    def test_missing_douyin_config_keeps_manual_path(self):
        with patch.dict(os.environ, {"YOULIAO_DOUYIN_ACCESS_TOKEN": "", "YOULIAO_DOUYIN_OPEN_ID": ""}):
            self.assertFalse(self.client.get("/api/integrations/status").json()["douyin"]["configured"])
            response = self.client.post("/api/integrations/douyin/snapshot", json={"itemId": "video1"})
        self.assertEqual(response.status_code, 503)

    def test_authorized_douyin_snapshot_does_not_invent_missing_fields(self):
        now = datetime.now(UTC)
        created = int((now - timedelta(hours=72)).timestamp())

        def handler(req):
            self.assertEqual(req.headers["access-token"], "example-token")
            self.assertEqual(req.url.params["open_id"], "example-open-id")
            self.assertEqual(req.url.host, "open.douyin.com")
            return httpx.Response(200, json={
                "data": {"error_code": 0, "list": [{
                    "item_id": "video1", "video_id": "123", "create_time": created,
                    "title": "示例作品",
                    "statistics": {"play_count": 512, "digg_count": 25, "comment_count": 0},
                }]},
            })

        transport = client_for(handler)
        with patch.dict(os.environ, {
            "YOULIAO_DOUYIN_ACCESS_TOKEN": "example-token",
            "YOULIAO_DOUYIN_OPEN_ID": "example-open-id",
        }), patch("backend.integrations.httpx.Client", return_value=transport):
            response = self.client.post("/api/integrations/douyin/snapshot", json={"itemId": "video1"})
        self.assertEqual(response.status_code, 200, response.text)
        snapshot = response.json()["snapshot"]
        self.assertEqual(snapshot["views"], 512)
        self.assertEqual(snapshot["comments"], 0)
        self.assertEqual(snapshot["hours"], 72)
        self.assertIsNone(snapshot["saves"])
        self.assertIsNone(snapshot["inquiries"])


if __name__ == "__main__":
    unittest.main()
