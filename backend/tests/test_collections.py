"""Collections: CRUD, membership and permissions."""

import uuid

from fastapi.testclient import TestClient


def _unique_name(prefix: str = "Collection") -> str:
    return f"{prefix} {uuid.uuid4().hex[:8]}"


def test_create_list_and_get_collection(client: TestClient, editor: dict, article: dict) -> None:
    name = _unique_name()
    created = client.post("/api/collections", headers=editor, json={"name": name, "description": "Test grouping"})
    assert created.status_code == 201, created.text
    body = created.json()
    assert body["name"] == name
    assert body["article_count"] == 0
    assert body["owner"]["role"] == "EDITOR"

    listed = client.get("/api/collections", headers=editor).json()
    assert any(c["id"] == body["id"] for c in listed)

    detail = client.get(f"/api/collections/{body['id']}", headers=editor).json()
    assert detail["articles"] == []


def test_viewer_cannot_create_collection(client: TestClient, viewer: dict) -> None:
    response = client.post("/api/collections", headers=viewer, json={"name": _unique_name()})
    assert response.status_code == 403


def test_duplicate_collection_name_rejected(client: TestClient, editor: dict) -> None:
    name = _unique_name()
    first = client.post("/api/collections", headers=editor, json={"name": name})
    assert first.status_code == 201
    duplicate = client.post("/api/collections", headers=editor, json={"name": name})
    assert duplicate.status_code == 409


def test_add_and_remove_article(client: TestClient, editor: dict, article: dict) -> None:
    created = client.post("/api/collections", headers=editor, json={"name": _unique_name()})
    collection_id = created.json()["id"]

    added = client.post(f"/api/collections/{collection_id}/articles/{article['id']}", headers=editor)
    assert added.status_code == 200, added.text
    assert added.json()["article_count"] == 1
    assert added.json()["articles"][0]["id"] == article["id"]

    removed = client.delete(f"/api/collections/{collection_id}/articles/{article['id']}", headers=editor)
    assert removed.status_code == 200
    assert removed.json()["article_count"] == 0


def test_only_owner_or_admin_can_modify_collection(
    client: TestClient, editor: dict, admin: dict, viewer: dict
) -> None:
    created = client.post("/api/collections", headers=editor, json={"name": _unique_name()})
    collection_id = created.json()["id"]

    # A second contributor (not the owner) cannot rename it...
    other_editor = client.post(
        "/api/auth/register",
        json={"name": "Other Editor", "email": f"other.{uuid.uuid4().hex[:6]}@corp.io", "password": "Secret123", "role": "EDITOR"},
    ).json()
    other_headers = {"Authorization": f"Bearer {other_editor['access_token']}"}
    forbidden = client.patch(f"/api/collections/{collection_id}", headers=other_headers, json={"description": "nope"})
    assert forbidden.status_code == 403

    # ...but an admin can.
    as_admin = client.patch(f"/api/collections/{collection_id}", headers=admin, json={"description": "Admin edit"})
    assert as_admin.status_code == 200
    assert as_admin.json()["description"] == "Admin edit"

    delete_denied = client.delete(f"/api/collections/{collection_id}", headers=other_headers)
    assert delete_denied.status_code == 403

    delete_ok = client.delete(f"/api/collections/{collection_id}", headers=editor)
    assert delete_ok.status_code == 204


def test_collection_requires_login(client: TestClient) -> None:
    assert client.get("/api/collections").status_code == 401
