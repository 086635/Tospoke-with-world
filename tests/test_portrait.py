import io
import unittest
import zipfile
from unittest.mock import patch
from backend import ai, portrait


class PortraitTest(unittest.TestCase):
    def setUp(self):
        self.inputs=[
            dict(id="one",event="1",text="先看失败样本",domain="研发"),
            dict(id="two",event="2",text="先找产品差评",domain="购物"),
        ]
        self.citations=[dict(id=r["id"],quote=r["text"],role="支持") for r in self.inputs]

    def grounded(self):
        return portrait.ground({"findings":[{"citations":self.citations}]},self.inputs)["findings"]

    def test_cross_domain_conflict(self):
        self.citations[-1]["role"]="反例"
        finding=self.grounded()[0]
        self.assertTrue(finding["conflict"])
        self.assertEqual(finding["domains"],2)

    def test_same_event_never_counted_twice(self):
        self.inputs[1]["event"]="1"
        self.assertFalse(self.grounded())

    def test_false_quote(self):
        self.citations[0]["quote"]="从未说过这句话"
        self.assertFalse(self.grounded())

    def test_source_filter(self):
        records=portrait.records([dict(self.inputs[0],**extra) for extra in [
            {"from":"AI"},{"from":"我","status":"archived"},{"from":"我","usage":"创作"}]])
        self.assertEqual(records,[])

    def test_archive_is_scoped(self):
        rows=[dict(scope="通用",text="可用规则",evidence="敏感原话",type="判断方式"),
              dict(scope="其他频道",text="其他规则"),dict(scope="仅提炼",text="个人信息"),
              dict(scope="通用",type="公开边界",text="客户名字")]
        content=portrait.archive(dict(activeMemory=rows),"ai")
        with zipfile.ZipFile(io.BytesIO(content)) as files:
            self.assertEqual(len(files.namelist()),4)
            text="".join(files.read(f).decode() for f in files.namelist())
        self.assertIn("可用规则",text)
        for private in ("敏感原话","其他规则","个人信息","客户名字"):
            self.assertNotIn(private,text)

    def test_isolated_answers(self):
        with patch("backend.ai._active",return_value=ai.Provider("ollama","","test")),patch(
            "backend.ai._model_response",return_value={"text":"回答"}) as generate:
            out=ai.run(ai.RunInput(action="voice_test",context={"profile":"特征","task":"问题"}))
        index=out["result"]["withProfile"]
        self.assertEqual(generate.call_count,2)
        self.assertEqual(generate.call_args_list[index].args[2]["profile"],"特征")
        self.assertEqual(generate.call_args_list[1-index].args[2],{"task":"问题"})
