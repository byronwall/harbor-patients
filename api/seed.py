import sys
from datetime import UTC, date, datetime, timedelta

from sqlalchemy import select
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.orm import Session

from api.db import Initialization, Note, Patient, engine

FIRST = [
    "Maya",
    "James",
    "Olivia",
    "Noah",
    "Amara",
    "Ethan",
    "Sofia",
    "Liam",
    "Ava",
    "Elise",
    "Leo",
    "Daniel",
    "Grace",
    "Isaac",
    "Rina",
    "Elena",
    "Naomi",
    "Jonah",
    "Marcus",
    "Samira",
]
LAST = [
    "Chen",
    "Wilson",
    "Martinez",
    "Williams",
    "Johnson",
    "Brown",
    "Patel",
    "Davis",
    "Thompson",
    "Green",
    "Carter",
    "Park",
    "Clark",
    "Jackson",
    "Ahmed",
    "Santos",
    "Moore",
    "Miller",
    "Young",
    "Brooks",
]
CONDITIONS = [
    "Asthma",
    "Hypertension",
    "Migraine",
    "Type 2 diabetes",
    "Seasonal allergies",
    "None reported",
    "Eczema",
    "Hypothyroidism",
]
EVENTS = [
    "Follow-up appointment booked.",
    "Requested a callback to discuss next steps.",
    "Confirmed the preferred pharmacy by phone.",
    "Updated the mailing address at check-in.",
    "Requested a copy of the visit summary.",
    "Confirmed the next appointment by phone.",
]


def fixture(i):
    first = FIRST[i % 20]
    last = LAST[(i + i // 20 * 3) % 20]
    if i == 102:
        first, last = "Maya", "Chen"
    return {
        "name": f"{first} {last}",
        "dob": date(1950 + i * 13 % 55, 1 + i * 7 % 12, 1 + i * 5 % 28)
        if i
        else date(1984, 4, 10),
        "contact": f"{first}.{last}{i + 1}@example.org".lower(),
        "address": f"{111 + i} {['Elm', 'Maple', 'Birch', 'Cedar'][i % 4]} Street, Fairview, IN",
        "status": "Inactive" if i % 5 == 3 else "Active",
        "visit": None if i % 13 == 12 else date(2026, 12, 12) - timedelta(days=i * 2),
        "conditions": CONDITIONS[i % 8],
        "allergies": ["Penicillin", "None reported", "Sulfa", "Latex", ""][i % 5],
        "blood": ["O+", "A+", "B+", "O-", "AB+", "A-", "B-", "AB-"][i % 8],
    }


def populate(db):
    owners = dict(
        db.execute(
            select(Patient.fixture, Patient.id).where(Patient.fixture.is_not(None))
        ).all()
    )
    notes = set(db.scalars(select(Note.fixture)))
    people = added = total = 0
    for i in range(120):
        key = f"person-{i}"
        if key not in owners:
            p = Patient(fixture=key, **fixture(i))
            db.add(p)
            db.flush()
            owners[key] = p.id
            people += 1
        for j in range((i + 2) % 4):
            token = f"{key}-{j}"
            total += 1
            if token in notes:
                continue
            when = datetime(2026, 12, 12, 16, 30, tzinfo=UTC) - timedelta(
                days=2 * (i + j)
            )
            db.add(
                Note(
                    fixture=token,
                    patient_id=owners[key],
                    timestamp=when,
                    text=EVENTS[(i + j) % len(EVENTS)],
                )
            )
            added += 1
    return f"Patients: {people} inserted, {120 - people} skipped. Notes: {added} inserted, {total - added} skipped."


def main():
    with Session(engine) as db, db.begin():
        first = db.scalar(
            insert(Initialization)
            .values(dataset="demo")
            .on_conflict_do_nothing()
            .returning(Initialization.dataset)
        )
        if not first and "--startup" in sys.argv:
            return
        result = populate(db)
    print(result)


if __name__ == "__main__":
    main()
