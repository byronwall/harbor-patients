from fastapi import APIRouter, HTTPException, Response
from sqlalchemy import delete, select

from api.db import Note
from api.models import Entry, NoteInput, Record
from api.patients import DB, Owner

router = APIRouter(prefix="/patients/{id}")


@router.get("/notes", response_model=list[Entry])
def history(patient: Owner, db: DB):
    return db.scalars(
        select(Note)
        .where(Note.patient_id == patient.id)
        .order_by(Note.timestamp.desc(), Note.id.desc())
    ).all()


@router.post("/notes", response_model=Entry, status_code=201)
def add_note(patient: Owner, body: NoteInput, db: DB):
    note = Note(patient_id=patient.id, **body.model_dump())
    db.add(note)
    db.commit()
    return note


@router.delete("/notes/{note_id}", status_code=204)
def remove_note(note_id: int, patient: Owner, db: DB):
    result = db.execute(
        delete(Note).where(Note.id == note_id, Note.patient_id == patient.id)
    )
    if not result.rowcount:
        raise HTTPException(404, "Note not found")
    db.commit()
    return Response(status_code=204)


def narrative(p, notes):
    facts = f"{p.name}, age {p.age}. Blood type: {p.blood or 'Not recorded'}. Conditions: {p.conditions or 'Not recorded'}. Allergies: {p.allergies or 'Not recorded'}."
    events = [
        f"On {n.timestamp:%b %d, %Y}, staff recorded “{n.text}”"
        for n in reversed(notes)
    ]
    return facts + " " + (" ".join(events) or "No notes recorded.")


@router.get("/summary")
def summary(patient: Owner, db: DB):
    return {
        "summary": narrative(
            Record.model_validate(patient, from_attributes=True), history(patient, db)
        )
    }
