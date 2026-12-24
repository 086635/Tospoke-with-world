import json
import unittest
from unittest.mock import patch

from fastapi import HTTPException

from backend.ai import Provider, RunInput, run


class InterviewRevisionTest(unittest.TestCase):
    def test_no_template_when_offline(self):
        with patch("backend.ai._active",return_value=Provider("local-fallback","","local")):
            for action in ("interview","rewrite_paragraph"):
                with self.assertRaises(HTTPException) as failure:
                    run(RunInput(action=action,context={"paragraph":"旧稿。"}))
                self.assertEqual(failure.exception.status_code,502)

    def test_interview_keeps_author_words(self):
        with patch("backend.ai._active",return_value=Provider("ollama","http://localhost","test")), patch(
            "backend.ai._http_json",return_value={"message":{"content":json.dumps({"question":"哪一轮开始的？"})}}
        ) as call:
            response=run(RunInput(action="interview",context={
                "history":[{"from":"我","text":"分数升了，我却开始怀疑了。","unused":"private"}],
                "record":{"title":"实验","text":"记录","unused":"private"},
                "changeAngle":True,
            }))
        messages=call.call_args.args[2]["messages"]
        self.assertNotIn("private",messages[1]["content"])
        self.assertIn("分数升了",messages[1]["content"])
        self.assertIn("矛盾处理",messages[0]["content"])
        self.assertEqual(response["result"]["question"],"哪一轮开始的？")

    def test_selection_context(self):
        with patch("backend.ai._active",return_value=Provider("ollama","http://localhost","test")), patch(
            "backend.ai._http_json",return_value={"message":{"content":"该由人确认吗"}}
        ) as call:
            response=run(RunInput(action="rewrite_paragraph",context={
                "paragraph":"由人确认。","before":"运行记录。","after":"仍待验证。",
                "request":"反问","voice":"口语"
            }))
        sent=json.loads(call.call_args.args[2]["messages"][1]["content"])
        self.assertEqual(sent["before"],"运行记录。")
        self.assertEqual(sent["after"],"仍待验证。")
        self.assertEqual(response["result"]["text"],"该由人确认吗？")
