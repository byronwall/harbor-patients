from fastapi.testclient import TestClient

from api.main import app


def test_html_and_json(monkeypatch, tmp_path):
    (tmp_path / "index.html").write_text("Harbor shell")
    monkeypatch.setattr("api.main.web", tmp_path)
    with TestClient(app) as http:
        for path in ["/", "/patients", "/patients/1", "/missing/nested/link"]:
            page = http.get(path, headers={"Accept": "text/html"})
            assert page.text == "Harbor shell"
            assert page.headers["vary"] == "Accept"
        for path in ["/patients/1", "/api/patients/1", "/patients/1/notes", "/health"]:
            accept = "application/json" if path == "/patients/1" else "text/html"
            response = http.get(path, headers={"Accept": accept})
            assert response.status_code == 200 and response.json()
            assert response.headers["vary"] == "Accept"
            assert response.headers["x-request-id"]
        for path in ["/docs", "/redoc", "/openapi.json"]:
            direct = http.get(path, headers={"Accept": "text/html"})
            alias = http.get("/api" + path, headers={"Accept": "text/html"})
            assert direct.status_code == alias.status_code == 200
            assert direct.content == alias.content and direct.text != "Harbor shell"
