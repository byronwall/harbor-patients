from datetime import date

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import select
from sqlalchemy.orm import Session

from api.db import Patient, engine, session
from api.main import app
from api.models import Record
from api.seed import populate


@pytest.fixture
def client():
    assert engine.url.database.endswith("_test")
    with engine.connect() as conn:
        outer = conn.begin()
        with Session(
            conn, join_transaction_mode="create_savepoint", expire_on_commit=False
        ) as db:
            app.dependency_overrides[session] = lambda: db
            try:
                yield TestClient(app), db
            finally:
                app.dependency_overrides.clear()
                outer.rollback()


def test_endpoint_validation():
    with TestClient(app) as http:
        assert http.get("/health").json() == {"status": "ok"}
        assert (
            http.post("/patients", json={"name": " ", "dob": "2100-01-01"}).status_code
            == 422
        )
        assert http.get("/patients?size=101").status_code == 422


def test_birthday(monkeypatch):
    monkeypatch.setattr("api.models.today", lambda: date(2026, 4, 9))
    assert Record(name="A", dob=date(1984, 4, 10), id=1).age == 41
    monkeypatch.setattr("api.models.today", lambda: date(2026, 4, 10))
    assert Record(name="A", dob=date(1984, 4, 10), id=1).age == 42


@pytest.mark.parametrize("prefix", ["", "/api"])
def test_lifecycle(client, prefix):
    http, db = client
    assert http.get(prefix + "/health").json() == {"status": "ok"}
    root = prefix + "/patients"
    body = {
        "name": "Test Person",
        "dob": "1999-02-01",
        "allergies": "Latex",
        "conditions": "Asthma",
        "blood": "A+",
    }
    created = http.post(root, json=body)
    assert created.status_code == 201
    path = f"{root}/{created.json()['id']}"
    assert (
        http.put(path, json=body | {"status": "Inactive"}).json()["status"]
        == "Inactive"
    )
    assert http.get(path).json()["status"] == "Inactive"
    notes = path + "/notes"

    def add(day, text):
        return http.post(
            notes, json={"timestamp": f"2026-05-{day}T09:00:00Z", "text": text}
        )

    assert add(20, " ").status_code == 422
    n = add(20, "second").json()["id"]
    add(10, "first")
    add(20, "third")
    assert http.delete(f"{root}/1/notes/{n}").status_code == 404
    assert [x["text"] for x in http.get(notes).json()] == ["third", "second", "first"]
    summary = http.get(path + "/summary").json()["summary"]
    assert summary.index("first") < summary.index("second") < summary.index("third")
    assert all(x in summary for x in ["Asthma", "Latex", "A+", "Test Person"])
    assert http.delete(f"{notes}/{n}").status_code == 204
    assert "second" not in http.get(path + "/summary").json()["summary"]
    assert http.delete(path).status_code == 204
    assert http.get(path).status_code == 404
    assert http.get(notes).status_code == 404


def test_directory(client):
    http, db = client
    rows = list(db.scalars(select(Patient).order_by(Patient.id)))
    assert len(rows) == 120
    for key in ["name", "age", "visit"]:
        for order in ["asc", "desc"]:
            result = []
            for i in range(1, 7):
                query = f"?page={i}&sort={key}&order={order}"
                a = http.get("/patients" + query).json()
                assert a == http.get("/api/patients" + query).json()
                result.extend(p["id"] for p in a["items"])
            field = {"name": "name", "age": "dob", "visit": "visit"}[key]
            values = [p for p in rows if getattr(p, field)]
            expected = sorted(
                values,
                key=lambda p: getattr(p, field),
                reverse=(order == "desc") != (key == "age"),
            )
            assert result == [p.id for p in expected] + [
                p.id for p in rows if not getattr(p, field)
            ]
    assert http.get("/patients?q=Maya%20Chen").json()["total"] == 2
    assert (
        http.get("/patients?q=Maya%20Chen&condition=Eczema&min_age=50").json()["items"][
            0
        ]["id"]
        == 103
    )
    for status in ["Active", "Inactive"]:
        assert http.get("/patients?status=" + status).json()["total"] == sum(
            p.status == status for p in rows
        )


def test_replenish(client):
    http, db = client
    db.get(Patient, 1).name = "Edited"
    db.delete(db.get(Patient, 2))
    db.flush()
    assert "Patients: 1 inserted" in populate(db)
    db.flush()
    assert "Notes: 0 inserted" in populate(db)
    assert db.get(Patient, 1).name == "Edited"
