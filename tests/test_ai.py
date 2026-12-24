import json
import unittest
from unittest.mock import patch

from backend.ai import RunInput, run
from backend.drafts import draft_result
from fastapi import HTTPException
from backend.skills import select_sources, source_inventory


class SkillRuntimeTest(unittest.TestCase):
    def test_vendored_references_resolve_for_every_workbench_action(self):
        wanted = {"nuwa-skill", "cheat-on-content"}
        inventory = source_inventory()
        self.assertEqual({item["id"] for item in inventory}, wanted)
        for item in inventory:
            self.assertRegex(item["revision"], r"^[0-9a-f]{40}$")
            self.assertTrue(item["files"])
        for action in (
            "interview", "extract", "topics", "rewrite_topic", "draft",
            "rewrite_paragraph", "evolve", "test_skill",
        ):
            with self.subTest(action=action):
                sources, notes = select_sources(action)
                self.assertTrue(sources)
                self.assertTrue(any(file in notes for source in sources for file in source["files"]))
                self.assertIn(" § ", notes)
        self.assertEqual({item["id"] for item in select_sources("draft")[0]}, wanted)

    def test_model_cannot_cite_unknown_material_or_hotspot(self):
        model_answer = {"grounded_story": {
            "title": "对照组怎么改变判断",
            "reason": "有对照素材",
            "materialIds": ["real", "invented", "private"],
            "hotUrl": "https://example.net/not-a-provided-source",
            "hotRef": "伪造的热榜",
        }}
        model_reply = {"message": {"content": json.dumps(model_answer)}}
        with patch.dict("os.environ", {"YOULIAO_MODEL_PROVIDER": "ollama"}), patch(
            "backend.ai._http_json", side_effect=[{"message":{"content":json.dumps({"ideas":[{"headline":"对照组怎么改变判断","tension":"判断","bridge":"比较"}]})}},model_reply]
        ) as request:
            response = run(RunInput(action="topics", context={
                "workspace": {"direction": "技术"},
                "materials": [
                    {"id": "real", "text": "作者先比较结果"},
                    {"id": "private", "text": "内部访谈", "usage": "提炼"},
                ],
                "hotSources": [{"title": "公开材料", "url": "https://example.org/source"}],
            }))
        self.assertEqual(response["provider"], "ollama")
        request_context = json.loads(request.call_args.args[2]["messages"][1]["content"])
        self.assertEqual([item["id"] for item in request_context["materials"]], ["real"])
        topic = response["result"]["topics"][0]
        self.assertEqual(topic["materialIds"], ["real"])
        self.assertEqual(topic["hotUrl"], "")
        self.assertEqual(topic["hotRef"], "")

    def test_explicit_offline_mode_is_identifiable(self):
        with patch.dict("os.environ", {"YOULIAO_MODEL_PROVIDER": "local-fallback"}):
            response = run(RunInput(action="extract", context={
                "axis": "判断方式", "quote": "我先验证边界再决定。", "scope": "通用",
            }))
        self.assertEqual(response["provider"], "local-fallback")
        self.assertTrue(response["fallbackReason"])
        self.assertIn("我先验证边界再决定。", response["result"]["text"])

    def test_ollama_draft_wraps_plain_text_without_losing_paragraphs(self):
        text = "我先把两份运行记录放在一起。\n\n对照输入以后，我才看出第二次参数不同。"
        with patch.dict("os.environ", {"YOULIAO_MODEL_PROVIDER": "ollama"}), patch(
            "backend.ai._http_json", return_value={"message": {"content": text}, "done_reason": "stop"}
        ) as request:
            response = run(RunInput(action="draft", context={
                "topic": {"title": "对照两份运行记录"},
                "materials": [{"id": "loop", "text": text + (
                    "\n我先把两次日志的模型标签和输入记录抄到对照表里，"
                    "再固定同一组样本和停止条件做第三次运行。"
                    "同样的输入条件下结果重新接近，所以我只说这批样本消除了此前看到的不一致，"
                    "下一批样本跑完才能判断能不能复用。"
                )}],
            }))
        message = request.call_args.args[2]
        self.assertNotIn("format", message)
        self.assertIn("不返回 JSON", message["messages"][0]["content"])
        self.assertEqual(response["provider"], "ollama")
        self.assertEqual(response["result"]["text"], text)

    def test_draft_removes_the_outline_preview_and_unbacked_timeline(self):
        text = (
            "开场：首先，我要说明的是，在过去的几个月里，我试了一个 Autoresearch Loop，结果与预期不同。"
            "接下来，我将详细描述实验过程，最后揭示原因。"
            "\n\n如果你也遇到跑偏，先把预期与实际并排写，再只改一项条件进行对照。"
        )
        result = draft_result(text, {
            "topic": {"title": "Autoresearch Loop 复盘"},
            "materials": [{"id": "loop", "text": "我设了一个 Loop，结果与预期不同，后来回头查了原因。"}],
        })
        for filler in ("开场", "我要说明的是", "过去的几个月", "接下来", "揭示原因"):
            self.assertNotIn(filler, result["text"])
        self.assertIn("只改一项条件", result["text"])
        self.assertTrue(any("哪条记录" in question for question in result["missing"]))
        self.assertTrue(any("定位到什么原因" in question for question in result["missing"]))

    def test_sparse_input_yields_grounded_outline_without_inventing_experiment_steps(self):
        text = "我给 Autoresearch 设了一个 Loop。结果和我原先预想的不同。我反过来排查原因，最后找到了问题。"
        with patch.dict("os.environ", {"YOULIAO_MODEL_PROVIDER": "ollama"}), patch(
            "backend.ai._http_json"
        ) as request:
            response = run(RunInput(action="draft", context={
                "duration": 105,
                "topic": {"title": "Autoresearch Loop 复盘", "gap": "缺少实际的排查路径"},
                "materials": [{"id": "loop", "text": text}],
            }))
        request.assert_not_called()
        draft = response["result"]
        self.assertEqual(draft["mode"], "evidence-outline")
        self.assertIn(text, draft["text"])
        self.assertIn("如果你也遇到实验跑偏", draft["text"])
        self.assertTrue(draft["missing"])

    def test_confirmed_details_and_long_material_outcomes_reach_model(self):
        material = "这是前段的现象描述。" + "中段记录。" * 515 + "最后的校验记录：统一采样后复跑到 80/100。"
        text = (
            "第一轮记录了 11 条误判，第二轮是 4 条。我把采样配置对齐，再用同一批样本复跑。"
            "\n\n复跑记录是 80/100。这个数字说明的是同一批样本里的表现，换样本还得再验证。"
        )
        with patch.dict("os.environ", {"YOULIAO_MODEL_PROVIDER": "ollama"}), patch(
            "backend.ai._http_json", return_value={"message": {"content": text}}
        ) as request:
            response = run(RunInput(action="draft", context={
                "duration": 105,
                "topic": {"title": "一次复跑", "evidenceNote": "第一轮 11 条误判，第二轮 4 条。"},
                "materials": [{"id": "log", "text": material}],
            }))
        context = json.loads(request.call_args.args[2]["messages"][1]["content"])
        self.assertEqual(context["writingTarget"]["seconds"], 105)
        self.assertIn("第一轮 11 条误判", context["topic"]["evidenceNote"])
        self.assertIn("最后的校验记录", context["materials"][0]["text"])
        self.assertIn("80/100", response["result"]["text"])
        self.assertEqual(response["result"]["missing"], [])


    def test_complete_uses_author_turns_even_with_short_material(self):
        payload = RunInput(action="draft", context={
            "complete": True, "topic": {"id": "t", "gap": "过期问题"},
            "materials": [{"text": "复盘一个循环。"}],
            "authorTurns": [
                {"from": "我", "stage": "口播", "topicId": "t", "text": "只重新打分，没重跑。"},
                {"from": "创作助手", "stage": "口播", "topicId": "t", "text": "猜测结果"},
                {"from": "我", "stage": "口播", "topicId": "other", "text": "其他选题"},
                {"from": "我", "stage": "素材", "topicId": "t", "text": "其他对话"},
            ],
        })
        text = "这次我没有重跑循环，只拿之前的输出重新打了一次分。改了计分方式，能说明什么？"
        with patch.dict("os.environ", {"YOULIAO_MODEL_PROVIDER": "ollama"}), patch(
            "backend.ai._http_json", return_value={"message": {"content": text}}
        ) as call:
            response = run(payload)
        sent = json.loads(call.call_args.args[2]["messages"][1]["content"])
        self.assertEqual(sent["authorNotes"], ["只重新打分，没重跑。"])
        self.assertNotIn("gap", sent["topic"])
        self.assertEqual(response["result"], {"text": text, "mode": "complete", "missing": []})

    def test_complete_rejects_placeholders_duplicates_and_offline_fallback(self):
        old = "我把同一批会议记录重新整理了一遍，发现有一条待办写错了人名，这个问题需要回看。"
        payload = RunInput(action="draft", context={"complete": True, "previousText": old,
                                                  "materials": [{"text": "会议复盘。"}]})
        for body in (old, old+"[待补充：结果]"):
            with patch.dict("os.environ", {"YOULIAO_MODEL_PROVIDER": "ollama"}), patch(
                "backend.ai._http_json", return_value={"message": {"content": body}}
            ), self.assertRaises(HTTPException):
                run(payload)
        with patch.dict("os.environ", {"YOULIAO_MODEL_PROVIDER": "off"}), self.assertRaises(HTTPException):
            run(payload)


if __name__ == "__main__":
    unittest.main()
