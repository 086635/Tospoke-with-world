import json
import unittest
from unittest.mock import patch
from fastapi import HTTPException
from backend.ai import run, RunInput, Provider, ProviderError
from backend.topic_engine import has_invented_quantity


class DiscoveryTest(unittest.TestCase):
    def setUp(self):
        self.payload = RunInput(action="topics",context={
            "materials":[{"id":"m","text":"核对记录"}],
            "memories":[{"id":"v","scope":"通用","text":"先说细节"},
                        {"id":"x","scope":"仅提炼","text":"不公开"}],
            "published":["已发过的标题"],
            "direction":"聚焦验证成本",
        })
        self.rows = [dict(title=t,group=t,materialIds=["m"],reason="有对照",quote="伪造引用",memoryId="v")
                     for t in ["谁担责","怎么设计","成本多高","限制在哪","已发过的标题"]]

    def invoke(self, reviews):
        def result(obj):
            return {"message":{"content":json.dumps(obj)}}
        second = reviews if isinstance(reviews, Exception) else result({"reviews":reviews})
        with patch("backend.ai._active",return_value=Provider("ollama","http://localhost","test")), patch(
            "backend.ai._http_json",side_effect=[
                result({"ideas":[{"headline":"核对成本由谁承担","tension":"时间","bridge":"核对记录"}]}),
                result({"topics":self.rows}),second]
        ) as calls:
            response=run(self.payload)
        strategy,first,second=[call.args[2]["messages"][1]["content"] for call in calls.call_args_list]
        self.assertNotIn("不公开",first)
        self.assertIn("先说细节",first)
        for term in ("先说细节","已发过的标题","聚焦验证成本"):
            self.assertNotIn(term,second)
        return response["result"]

    def test_ranking_and_grounding(self):
        reviews = [dict(id=i, scores=[i]*7, unsupported=i==4,duplicateOf=3 if i==2 else 0,
                        note="观点清楚",test="看讨论") for i in range(1,5)]
        result=self.invoke(reviews)
        self.assertTrue(result["discovery"]["reviewed"])
        self.assertEqual([r["title"] for r in result["topics"]],["成本多高","谁担责"])
        self.assertEqual(result["topics"][0]["quote"],"核对记录")
        self.assertEqual(result["topics"][1]["pick"],"试新方向")

    def test_no_fake_scores(self):
        for reviews in ([],ProviderError("timeout")):
            result=self.invoke(reviews)
            self.assertFalse(result["discovery"]["reviewed"])
            self.assertNotIn("scores", result["topics"][0])
            self.assertEqual(len(result["topics"]),4)

    def test_no_canned_topics(self):
        with patch("backend.ai._active",return_value=Provider("local-fallback","","test")), self.assertRaises(HTTPException):
            run(self.payload)

    def test_false_duration(self):
        self.assertTrue(has_invented_quantity({"hook":"我花了一整个下午"},"核对"))
        self.assertFalse(has_invented_quantity({"hook":"我跑了12轮"},"实验共跑了12轮"))
