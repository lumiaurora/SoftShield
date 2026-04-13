from datetime import datetime
from enum import Enum

from pydantic import BaseModel, ConfigDict


class SimulationMode(str, Enum):
    idle = "idle"
    normal = "normal"
    spike = "spike"
    attack = "attack"


class SimulationModePayload(BaseModel):
    mode: SimulationMode


class SimulationStateRead(BaseModel):
    is_running: bool
    mode: SimulationMode
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
