from datetime import UTC, date, datetime
from typing import Literal

from pydantic import (
    AwareDatetime,
    BaseModel,
    ConfigDict,
    Field,
    computed_field,
    model_validator,
)

Status = Literal["Active", "Inactive"]


def today():
    return datetime.now(UTC).date()


class Profile(BaseModel):
    model_config = ConfigDict(
        str_strip_whitespace=True, str_max_length=300, extra="forbid"
    )
    name: str = Field(min_length=1, max_length=100)
    dob: date
    contact: str = Field(default="", pattern=r"^$|^[^\s@]+@[^\s@]+\.[^\s@]+$")
    address: str = ""
    status: Status = "Active"
    blood: Literal["", "A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"] = ""
    conditions: str = ""
    allergies: str = ""
    visit: date | None = None

    @model_validator(mode="after")
    def check_dates(self):
        if self.dob > today():
            raise ValueError("Birth date cannot be in the future")
        if self.visit and not self.dob <= self.visit <= today():
            raise ValueError("Visit must be between birth and today")
        return self


class Record(Profile):
    id: int

    @computed_field
    @property
    def age(self) -> int:
        now = today()
        return (
            now.year
            - self.dob.year
            - ((now.month, now.day) < (self.dob.month, self.dob.day))
        )


class NoteInput(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)
    timestamp: AwareDatetime
    text: str = Field(min_length=1, max_length=4000)


class Entry(NoteInput):
    id: int
    patient_id: int


class Filters(BaseModel):
    q: str = Field("", max_length=100)
    status: Status | None = None
    condition: str = Field("", max_length=100)
    min_age: int | None = Field(None, ge=0)
    max_age: int | None = Field(None, ge=0)
    since: date | None = None
    until: date | None = None
    sort: Literal["name", "visit", "age"] = "visit"
    order: Literal["asc", "desc"] = "desc"
    page: int = Field(1, ge=1, le=1000000)
    size: int = Field(20, ge=1, le=100)


class Page(BaseModel):
    items: list[Record]
    total: int
    page: int
    size: int
