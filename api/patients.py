from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query, Response
from sqlalchemy import String, cast, func, or_, select
from sqlalchemy.orm import Session

from api.db import Patient, session
from api.models import Filters, Page, Profile, Record, today

router = APIRouter()
DB = Annotated[Session, Depends(session)]


def lookup(id: int, db: DB):
    patient = db.get(Patient, id)
    if not patient:
        raise HTTPException(404, "Patient not found")
    return patient


Owner = Annotated[Patient, Depends(lookup)]


def predicates(f):
    age = func.extract("year", func.age(today(), Patient.dob))
    if f.q:
        yield or_(
            Patient.name.icontains(f.q, autoescape=True),
            cast(Patient.id, String) == f.q.lstrip("#"),
        )
    if f.condition:
        yield Patient.conditions.icontains(f.condition, autoescape=True)
    if f.status:
        yield Patient.status == f.status
    if f.since:
        yield Patient.visit >= f.since
    if f.until:
        yield Patient.visit <= f.until
    if f.min_age is not None:
        yield age >= f.min_age
    if f.max_age is not None:
        yield age <= f.max_age


@router.get("/patients", response_model=Page)
def directory(f: Annotated[Filters, Query()], db: DB):
    where = list(predicates(f))
    total = db.scalar(select(func.count(Patient.id)).where(*where))
    key = {
        "name": func.lower(Patient.name),
        "visit": Patient.visit,
        "age": Patient.dob,
    }[f.sort]
    descending = (f.order == "desc") != (f.sort == "age")
    order = key.desc() if descending else key.asc()
    rows = select(Patient).where(*where).order_by(order.nulls_last(), Patient.id)
    items = db.scalars(rows.limit(f.size).offset((f.page - 1) * f.size)).all()
    return {"items": items, "total": total, "page": f.page, "size": f.size}


@router.get("/patients/{id}", response_model=Record)
def profile(patient: Owner):
    return patient


@router.post("/patients", response_model=Record, status_code=201)
def create(body: Profile, db: DB):
    patient = Patient(**body.model_dump())
    db.add(patient)
    db.commit()
    return patient


@router.put("/patients/{id}", response_model=Record)
def update(patient: Owner, body: Profile, db: DB):
    for key, value in body.model_dump().items():
        setattr(patient, key, value)
    db.commit()
    return patient


@router.delete("/patients/{id}", status_code=204)
def delete_patient(patient: Owner, db: DB):
    db.delete(patient)
    db.commit()
    return Response(status_code=204)
