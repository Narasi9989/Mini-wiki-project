"""Advanced search, related articles, analytics, migrations and the AI assistant."""

import sqlite3
import tempfile
import uuid
from collections.abc import Iterator
from pathlib import Path
from typing import Any

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, inspect

from app.ai.provider import get_ai_provider
from app.ai.rate_limit import ai_rate_limiter
from app.database.migrations import run_migrations
from app.main import app
from app.search.engine import stem, tokenize


# ------------------------------------------------------------------ search engine unit tests
def test_tokenizer_and_stemming() -> None:
    assert stem("deployments") == "deployment"
    assert stem("policies") == "policy"
    assert tokenize("How do I request the VPN?") == ["request", "vpn"]


def test_advanced_search_fulltext(client: TestClient, viewer: dict) -> None:
    data = client.get("/api/search", params={"q": "vpn access"}, headers=viewer).json()
    assert data["mode_used"] == "fulltext"
    assert data["total"] >= 1
    top = data["items"][0]
    assert "vpn" in top["article"]["title"].lower()
    assert "vpn" in top["matched_terms"]
    assert top["snippet"]
    assert all(item["article"]["status"] == "PUBLISHED" for item in data["items"])
    assert {f["value"] for f in data["facets"]["statuses"]} == {"PUBLISHED"}


def test_search_prefix_expansion_and_filters(client: TestClient, viewer: dict, editor: dict) -> None:
    # "deploy" matches "deployment" through prefix expansion.
    data = client.get("/api/search", params={"q": "deploy"}, headers=viewer).json()
    assert any("Deployment" in i["article"]["title"] for i in data["items"])

    tagged = client.get("/api/search", params={"q": "", "tags": ["runbook"]}, headers=viewer).json()
    assert tagged["mode_used"] == "browse" and tagged["total"] >= 1
    assert all("runbook" in i["article"]["tags"] for i in tagged["items"])

    drafts = client.get("/api/search", params={"status": "DRAFT"}, headers=editor).json()
    assert drafts["total"] >= 1
    assert client.get("/api/search", params={"status": "DRAFT"}, headers=viewer).json()["total"] == 0


def test_semantic_mode_falls_back_without_embeddings(client: TestClient, viewer: dict) -> None:
    data = client.get("/api/search", params={"q": "connect remotely to company network vpn", "mode": "semantic"}, headers=viewer).json()
    assert data["mode_used"] == "lexical-similarity"
    assert data["note"]
    assert data["total"] >= 1

    hybrid = client.get("/api/search", params={"q": "incident on-call", "mode": "hybrid"}, headers=viewer).json()
    assert hybrid["mode_used"].startswith("hybrid")


def test_search_logging_and_suggestions(client: TestClient, viewer: dict) -> None:
    term = f"zqx{uuid.uuid4().hex[:6]}"
    client.get("/api/search", params={"q": term}, headers=viewer)
    gaps = client.get("/api/analytics/knowledge-gaps", headers=client.headers | _editor_headers(client)).json()
    assert any(g["query"] == term for g in gaps["failed_searches"])
    assert client.get("/api/search/suggestions", params={"q": "vp"}, headers=viewer).status_code == 200


def _editor_headers(client: TestClient) -> dict:
    token = client.post(
        "/api/auth/login", json={"email": "sonal.editor@miniwiki.com", "password": "Editor@123"}
    ).json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


def test_related_articles(client: TestClient, viewer: dict) -> None:
    vpn = client.get("/api/search", params={"q": "Requesting VPN Access"}, headers=viewer).json()["items"][0]["article"]
    related = client.get(f"/api/articles/{vpn['id']}/related", headers=viewer).json()
    assert related, "expected related articles"
    assert all(r["article"]["id"] != vpn["id"] for r in related)
    assert related[0]["reason"]


# ------------------------------------------------------------------ knowledge health (removed)
def test_knowledge_health_endpoints_are_gone(client: TestClient, admin: dict) -> None:
    assert client.get("/api/knowledge-health/report", headers=admin).status_code == 404
    assert client.post("/api/knowledge-health/scan", headers=admin).status_code == 404
    assert client.get("/api/knowledge-health/history", headers=admin).status_code == 404
    assert not any(p.startswith("/api/knowledge-health") for p in app.openapi()["paths"])


# ------------------------------------------------------------------ analytics
def test_analytics_overview(client: TestClient, admin: dict, viewer: dict) -> None:
    assert client.get("/api/analytics/overview", headers=viewer).status_code == 403
    data = client.get("/api/analytics/overview?days=30", headers=admin).json()
    assert data["totals"]["views"] > 0 and data["totals"]["searches"] > 0
    assert data["most_viewed"][0]["views"] >= data["most_viewed"][-1]["views"]
    assert any(t["query"] == "vpn" for t in data["top_searches"])
    assert data["top_contributors"]
    assert len(data["growth"]) == 12 and data["growth"][-1]["total"] >= data["growth"][0]["total"]
    assert len(data["daily"]) == 30
    assert sum(c["total"] for c in data["categories"]) == sum(data["status_breakdown"].values())

    gaps = client.get("/api/analytics/knowledge-gaps", headers=admin).json()
    assert any(g["query"] == "expense report" for g in gaps["failed_searches"])
    assert gaps["unanswered_questions"]


# ------------------------------------------------------------------ migrations
def test_migrations_upgrade_old_database() -> None:
    path = Path(tempfile.mkdtemp()) / "old.db"
    con = sqlite3.connect(path)
    con.executescript(
        """
        CREATE TABLE users (id INTEGER PRIMARY KEY, name VARCHAR, email VARCHAR, password_hash VARCHAR,
                            role VARCHAR, created_at DATETIME);
        CREATE TABLE articles (id INTEGER PRIMARY KEY, title VARCHAR, content TEXT, status VARCHAR,
                               category_id INTEGER, created_by INTEGER, created_at DATETIME,
                               updated_at DATETIME, is_deleted BOOLEAN);
        CREATE TABLE collections (id INTEGER PRIMARY KEY, name VARCHAR, description TEXT, created_by INTEGER,
                                  created_at DATETIME, updated_at DATETIME);
        INSERT INTO collections (id, name, created_by) VALUES (1, 'Old', 1);
        """
    )
    con.close()
    engine = create_engine(f"sqlite:///{path.as_posix()}")
    assert run_migrations(engine) == ["0001", "0002", "0003", "0004"]
    assert run_migrations(engine) == []  # recorded, never re-applied
    inspector = inspect(engine)
    assert "last_edited_by" in {c["name"] for c in inspector.get_columns("articles")}
    assert {"kind", "icon", "color"} <= {c["name"] for c in inspector.get_columns("collections")}
    with engine.connect() as conn:
        assert conn.exec_driver_sql("SELECT kind FROM collections").scalar() == "CUSTOM"
    engine.dispose()


def test_migration_removes_knowledge_health_data() -> None:
    path = Path(tempfile.mkdtemp()) / "health.db"
    con = sqlite3.connect(path)
    con.executescript(
        """
        CREATE TABLE knowledge_health_reports (id INTEGER PRIMARY KEY, score INTEGER);
        INSERT INTO knowledge_health_reports (id, score) VALUES (1, 80);
        CREATE TABLE notifications (id INTEGER PRIMARY KEY, type VARCHAR);
        INSERT INTO notifications (type) VALUES ('HEALTH_ALERT'), ('MENTION');
        CREATE TABLE activity_logs (id INTEGER PRIMARY KEY, action VARCHAR);
        INSERT INTO activity_logs (action) VALUES ('health.scan'), ('article.update');
        CREATE TABLE workspace_settings (key VARCHAR PRIMARY KEY, value TEXT);
        INSERT INTO workspace_settings VALUES ('stale_after_days', '90'), ('health_alert_threshold', '70'),
                                              ('workspace_name', '"Acme"');
        CREATE TABLE schema_migrations (version VARCHAR(80) PRIMARY KEY, description VARCHAR(300) NOT NULL,
                                        applied_at DATETIME NOT NULL);
        INSERT INTO schema_migrations VALUES ('0001', 'x', '2026-01-01'), ('0002', 'x', '2026-01-01'),
                                             ('0003', 'x', '2026-01-01');
        """
    )
    con.close()
    engine = create_engine(f"sqlite:///{path.as_posix()}")
    assert run_migrations(engine) == ["0004"]
    assert "knowledge_health_reports" not in inspect(engine).get_table_names()
    with engine.connect() as conn:
        assert [r[0] for r in conn.exec_driver_sql("SELECT type FROM notifications")] == ["MENTION"]
        assert [r[0] for r in conn.exec_driver_sql("SELECT action FROM activity_logs")] == ["article.update"]
        assert [r[0] for r in conn.exec_driver_sql("SELECT key FROM workspace_settings")] == ["workspace_name"]
    engine.dispose()


# ------------------------------------------------------------------ AI assistant (fake provider)
class FakeProvider:
    def __init__(self) -> None:
        self.calls: list[dict[str, Any]] = []
        self.responses: dict[str, dict[str, Any]] = {}

    def generate(self, *, system: str, prompt: str, output: type, effort: str = "medium", max_tokens: int = 4000):
        self.calls.append({"system": system, "prompt": prompt, "output": output.__name__})
        return output.model_validate(self.responses[output.__name__])


@pytest.fixture
def fake_ai() -> Iterator[FakeProvider]:
    ai_rate_limiter.reset()
    fake = FakeProvider()
    app.dependency_overrides[get_ai_provider] = lambda: fake
    yield fake
    app.dependency_overrides.pop(get_ai_provider, None)
    ai_rate_limiter.reset()


def test_assistant_endpoints_disabled(client: TestClient, editor: dict) -> None:
    assert client.post("/api/ai/assistant/ask", headers=editor, json={"question": "vpn?"}).status_code == 503
    assert client.post("/api/ai/draft", headers=editor, json={"topic": "Rotating keys"}).status_code == 503


def test_assistant_ask_explains_and_suggests(client: TestClient, viewer: dict, fake_ai: FakeProvider) -> None:
    vpn = client.get("/api/search", params={"q": "Requesting VPN Access"}, headers=viewer).json()["items"][0]["article"]
    fake_ai.responses["ExplainedAnswerOutput"] = {
        "answered": True,
        "answer": "Open the IT portal and request VPN access.",
        "source_ids": [vpn["id"]],
        "explanation": "The VPN article lists these steps.",
    }
    data = client.post(
        "/api/ai/assistant/ask", headers=viewer, json={"question": "How do I request VPN access?"}
    ).json()
    assert data["answered"] is True
    assert data["explanation"] == "The VPN article lists these steps."
    assert data["sources"][0]["id"] == vpn["id"]
    assert data["retrieved"]
    assert all(r["id"] != vpn["id"] for r in data["related"])
    assert "explanation" in fake_ai.calls[-1]["system"]


def test_assistant_summarize_draft_and_gaps(client: TestClient, editor: dict, viewer: dict, fake_ai: FakeProvider) -> None:
    vpn = client.get("/api/search", params={"q": "Requesting VPN Access"}, headers=viewer).json()["items"][0]["article"]
    fake_ai.responses["ArticleSummaryOutput"] = {"summary": "How to get VPN.", "key_points": ["Use the portal", " "]}
    summary = client.post(f"/api/ai/articles/{vpn['id']}/summarize", headers=viewer).json()
    assert summary == {"article_id": vpn["id"], "summary": "How to get VPN.", "key_points": ["Use the portal"]}

    fake_ai.responses["DraftOutput"] = {"title": "Runbook: Rotate keys", "content": "## Overview\n...", "tags": ["Keys"]}
    draft = client.post(
        "/api/ai/draft", headers=editor, json={"topic": "Rotating API keys", "template_key": "runbook"}
    ).json()
    assert draft["title"] == "Runbook: Rotate keys"
    assert draft["tags"][:2] == ["keys", "runbook"] and draft["template_key"] == "runbook"
    assert "## Rollback" in fake_ai.calls[-1]["prompt"]  # template structure was supplied
    assert client.post("/api/ai/draft", headers=viewer, json={"topic": "x y z"}).status_code == 403
    assert client.post("/api/ai/draft", headers=editor, json={"topic": "abc", "template_key": "nope"}).status_code == 400

    fake_ai.responses["GapSuggestionsOutput"] = {
        "suggestions": [
            {"title": "Submitting expense reports", "reason": "Searched 4x", "outline": ["Steps"], "category": "hr & people"}
        ]
    }
    gaps = client.post("/api/ai/knowledge-gaps", headers=editor).json()
    assert gaps["suggestions"][0]["category"]["name"] == "HR & People"
    assert "expense report" in fake_ai.calls[-1]["prompt"]
