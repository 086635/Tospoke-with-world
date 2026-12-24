import tempfile
import unittest
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from fastapi.testclient import TestClient

from backend.schemas import MaterialInput
from backend.storage import RevisionConflict, Store


def material(external_id="doc-1", source="Obsidian"):
    return {"source": source, "externalId": external_id, "title": "复盘", "text": "依照交接记录检查", "usage": "双用"}


class StoreTests(unittest.TestCase):
    def test_reopen_and_atomic_revision_conflict(self):
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder) / "nested" / "test.db"
            first = Store(path)
            first.initialize()
            self.assertIsNone(first.read().state)
            self.assertEqual(first.replace({"draft": "初稿", "works": []}, 0).revision, 1)
            reopened = Store(path)
            reopened.initialize()
            self.assertEqual(reopened.read().state["draft"], "初稿")

            def write(store, value):
                try:
                    return store.replace({"draft": value}, 1).revision
                except RevisionConflict as error:
                    self.assertEqual(error.revision, 2)
                    return 0

            with ThreadPoolExecutor(max_workers=2) as workers:
                calls = [workers.submit(write, first, "版本甲"), workers.submit(write, reopened, "版本乙")]
                results = sorted(task.result() for task in calls)
            self.assertEqual(results, [0, 2])
            self.assertIn(reopened.read().state["draft"], ("版本甲", "版本乙"))

    def test_import_merges_and_only_counts_new_source_pairs(self):
        with tempfile.TemporaryDirectory() as folder:
            store = Store(Path(folder) / "test.db")
            store.initialize()
            store.replace({"draft": "保留此草稿", "materials": [{"title": "手录"}]}, 0)
            item = MaterialInput.model_validate(material())
            other_source = MaterialInput.model_validate(material(source="GitHub"))
            record, imported = store.import_materials([item, item, other_source])
            self.assertEqual(len(imported), 2)
            self.assertEqual(record.revision, 2)
            self.assertEqual(record.state["draft"], "保留此草稿")
            self.assertEqual(record.state["materials"][-1], {"title": "手录"})
            self.assertEqual(imported[0]["status"], "active")
            self.assertEqual(store.import_materials([item]), (record, []))


class ApiTests(unittest.TestCase):
    def setUp(self):
        from backend.main import create_app

        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        root = Path(folder.name)
        self.dist = root / "dist"
        self.db_path = root / "data.db"
        self.dist.mkdir()
        self.application = create_app(self.db_path, self.dist)
        self.client = TestClient(self.application)
        self.client.__enter__()
        self.addCleanup(self.client.__exit__, None, None, None)

    def test_http_conflict_and_static_frontend(self):
        self.assertEqual(self.client.get("/").status_code, 503)
        before = self.client.get("/api/health").json()
        self.assertEqual((before["app"], before["frontend"], before["revision"]), ("you-liao", False, 0))
        self.assertEqual(self.client.get("/api/state").json(), {"state": None, "revision": 0})
        self.assertEqual(self.client.put("/api/state", json={"state": {"content": "测试"}, "revision": 0}).status_code, 200)
        response = self.client.put("/api/state", json={"state": {"content": "过期编辑"}, "revision": 0})
        self.assertEqual(response.status_code, 409)
        self.assertEqual(response.json()["detail"], {"code": "revision_conflict", "revision": 1})
        self.assertEqual(self.client.get("/api/state").json()["state"]["content"], "测试")
        self.dist.joinpath("index.html").write_text("<!doctype html><title>有料</title>", encoding="utf-8")
        self.dist.joinpath("assets").mkdir()
        self.dist.joinpath("assets", "editor.js").write_text("window.editor = true;", encoding="utf-8")
        self.assertIn("<title>有料</title>", self.client.get("/").text)
        self.assertEqual(self.client.get("/assets/editor.js").status_code, 200)

    def test_http_import_and_local_write_policy(self):
        response = self.client.post("/api/materials/import", json={"items": [material(), material()]})
        self.assertEqual(response.status_code, 200, response.text)
        payload = response.json()
        self.assertEqual((payload["added"], payload["skipped"], payload["revision"]), (1, 1, 1))
        self.assertEqual(payload["state"]["materials"], payload["imported"])
        same = self.client.post("/api/materials/import", json=material(), headers={"Origin": "http://testserver"})
        self.assertEqual((same.status_code, same.json()["skipped"], same.json()["revision"]), (200, 1, 1))
        origin = {"Origin": "https://example.test"}
        self.assertEqual(self.client.post("/api/materials/import", json=material("foreign"), headers=origin).status_code, 403)
        self.assertEqual(self.client.get("/api/state", headers={"Host": "example.test"}).status_code, 400)
        self.assertEqual(
            self.client.put("/api/state", json={"state": {}, "revision": 1}, headers={"Content-Length": "1000000000"}).status_code,
            413,
        )
        self.assertEqual(self.client.get("/api/state").json()["revision"], 1)

    def test_review_selection_filters_and_missing_values(self):
        def snap(hours=72, saves=5, source="实际", date="2026-12-20"):
            return {"hours": hours, "views": 100, "saves": saves, "source": source, "asOf": date}

        def work(identifier, **changes):
            return {
                "id": identifier,
                "channel": "抖音",
                "status": "可复盘",
                "workspace": "ai",
                "group": "实验归因",
                "snapshots": [snap()],
                **changes,
            }

        works = [
            work("old-and-new", snapshots=[snap(hours=70), snap(hours=74, saves=12, date="2026-12-21")]),
            work("zero", snapshots=[snap(saves=0)]),
            work("other-group", group="工具介绍", snapshots=[snap(saves=3)]),
            work("missing", snapshots=[snap(saves=None)]),
            work("paid", paid=True),
            work("archived", archived=True),
            work("wrong-channel", channel="视频号"),
            work("wrong-window", snapshots=[snap(hours=60)]),
            work("pending", status="待发布"),
            work("demo", snapshots=[snap(source="演示换算")]),
            work("other-workspace", workspace="life"),
        ]
        state = {"works": works, "workspaces": [{"id": "ai", "channel": "抖音"}]}
        self.assertEqual(self.client.put("/api/state", json={"state": state, "revision": 0}).status_code, 200)
        params = {"workspaceId": "ai", "metric": "收藏率", "dataset": "实际录入", "hours": 72}
        response = self.client.get("/api/analytics", params=params)
        self.assertEqual(response.status_code, 200, response.text)
        report = response.json()
        self.assertEqual((report["included"], report["excluded"]), (3, 7))
        self.assertEqual(report["skipped"], {"archived": 1, "paid": 1, "channel": 1, "window": 2, "metric": 1, "pending": 1})
        self.assertEqual([row["group"] for row in report["rows"]], ["实验归因", "工具介绍"])
        self.assertEqual(report["rows"][0]["median"], 6)
        self.assertEqual([item["val"] for item in report["rows"][0]["list"]], [12, 0])
        demo = self.client.get("/api/analytics", params={**params, "dataset": "演示数据"}).json()
        self.assertEqual(demo["included"], 1)
        self.assertEqual(demo["rows"][0]["list"][0]["w"]["id"], "demo")


if __name__ == "__main__":
    unittest.main()
