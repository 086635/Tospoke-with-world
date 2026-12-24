import os
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from fastapi.testclient import TestClient

from backend.ai import ProviderError
from backend.main import create_app
from backend.model_settings import config


class ModelSettingsTest(unittest.TestCase):
    @patch("backend.ai._http_json")
    def test_change_provider(self, http):
        def respond(provider, endpoint, payload=None, *args, **kwargs):
            if endpoint == "/api/tags":
                return {"models": [{"name": "local:latest"}]}
            self.assertEqual(endpoint, "/chat/completions")
            self.assertEqual(provider.api_key, "dummy-secret")
            if provider.model == "invalid":
                raise ProviderError("模型服务返回 HTTP 401")
            return {"choices": [{"message": {"content": '{"text":"收到"}'}}]}

        http.side_effect = respond
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "studio.db"
            with TestClient(create_app(path)) as client:
                route = "/api/ai/config"
                remote = dict(provider="openai-compatible", model="remote",
                              url="https://example.org/v1/chat/completions", key="dummy-secret")
                self.assertTrue(client.post(route, json=dict(remote, operation="test")).is_success)
                self.assertFalse(config(path))
                self.assertTrue(client.post(route, json=dict(remote, operation="save")).is_success)
                self.assertNotIn("dummy-secret", client.get(route).text + client.get("/api/state").text)
                if os.name == "nt":
                    self.assertNotIn(b"dummy-secret", config(path)["secret"])
                self.assertEqual(config(path)["url"], "https://example.org/v1")
                for change in [dict(url="https://other.example/v1", key=""), dict(model="invalid"),
                               dict(url="http://example.org/v1"), dict(url="https://example.org/v1?key=x")]:
                    self.assertEqual(client.post(route, json={**remote, **change, "operation": "save"}).status_code, 400)
                self.assertEqual(config(path)["model"], "remote")
                out = client.post("/api/ai/run", json={"action": "discuss", "context": {"request": "聊聊选题"}}).json()
                self.assertEqual(out["result"]["text"], "收到")
                self.assertEqual(out["provider"], "openai-compatible")
                self.assertTrue(client.post(route, json=dict(provider="ollama", model="local:latest", operation="save")).is_success)
                self.assertEqual(client.get("/api/ai/status").json()["model"], "local:latest")
                self.assertTrue(client.post(route, json={"operation":"forget"}).is_success)
                self.assertFalse(config(path)["secret"])
