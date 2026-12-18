import os
from datetime import date, datetime

from sqlalchemy import DateTime, ForeignKey, Index, create_engine
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column

engine = create_engine(os.environ["DATABASE_URL"], pool_pre_ping=True)


def session():
    with Session(engine, expire_on_commit=False) as db:
        yield db


class Base(DeclarativeBase):
    pass


class Initialization(Base):
    __tablename__ = "initialization"
    dataset: Mapped[str] = mapped_column(primary_key=True)


class Patient(Base):
    __tablename__ = "patients"
    id: Mapped[int] = mapped_column(primary_key=True)
    fixture: Mapped[str | None] = mapped_column(unique=True)
    name: Mapped[str]
    dob: Mapped[date]
    contact: Mapped[str]
    address: Mapped[str]
    blood: Mapped[str]
    allergies: Mapped[str]
    conditions: Mapped[str]
    status: Mapped[str]
    visit: Mapped[date | None]


class Note(Base):
    __tablename__ = "notes"
    __table_args__ = (Index("history", "patient_id", "timestamp", "id"),)
    id: Mapped[int] = mapped_column(primary_key=True)
    fixture: Mapped[str | None] = mapped_column(unique=True)
    patient_id: Mapped[int] = mapped_column(
        ForeignKey("patients.id", ondelete="CASCADE")
    )
    timestamp: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    text: Mapped[str]
