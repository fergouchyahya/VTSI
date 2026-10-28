from datetime import date
from typing import Literal
from pydantic import BaseModel, ConfigDict, Field


class Record(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    id: str = Field(pattern=r"^NC-\d{3}$")
    titre: str = Field(min_length=1, max_length=120)
    secteur: str = Field(min_length=1, max_length=80)
    montant_fictif: int = Field(ge=0, le=100000, strict=True)
    date: date


class Extraction(BaseModel):
    model_config = ConfigDict(extra="forbid")
    records: list[Record] = Field(max_length=5)


class ActRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")
    act: Literal[1, 2, 3]


class RunRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")
    method: Literal["classical", "ai", "recorded"] = "classical"


class PolicyRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")
    mode: Literal["off", "observe", "protect", "aggressive"]


class ScenarioRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")
    scenario: Literal["reader", "monitor", "burst", "false-positive"]
