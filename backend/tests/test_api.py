from fastapi.testclient import TestClient
from app.main import app

with TestClient(app) as client:
    pass


def test_health():
    with TestClient(app) as client:
        res = client.get("/health")
        assert res.status_code == 200
        assert res.json()["status"] == "ok"


def test_auth_child_dashboard_and_guides_flow():
    with TestClient(app) as client:
        # 1. Register
        reg = client.post("/api/v1/auth/register", json={
            "full_name": "Priya Sharma",
            "email": "priya.test@example.com",
            "password": "StrongPassword123!",
        })
        assert reg.status_code in (201, 400)

        # 2. Login
        login = client.post("/api/v1/auth/login", json={
            "email": "priya.test@example.com",
            "password": "StrongPassword123!",
        })
        assert login.status_code == 200
        token = login.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}

        # 3. Create Child
        child_res = client.post("/api/v1/children", json={
            "name": "Ananya",
            "date_of_birth": "2024-06-15",
            "is_first_child": True,
            "primary_concerns": "Sleeping, Emotional development",
        }, headers=headers)
        assert child_res.status_code == 201
        child_id = child_res.json()["id"]

        # 4. Dashboard
        dash = client.get(f"/api/v1/dashboard/{child_id}", headers=headers)
        assert dash.status_code == 200
        assert dash.json()["child"]["name"] == "Ananya"

        # 5. Age-based Guide
        guide = client.get("/api/v1/guides/2")
        assert guide.status_code == 200
        assert guide.json()["age_years"] == 2

        # 6. AI Chat
        ai = client.post("/api/v1/ai/chat", json={
            "message": "My child is having tantrums. What should I do?",
            "child_id": child_id,
        }, headers=headers)
        assert ai.status_code == 200
        assert "reply" in ai.json()
