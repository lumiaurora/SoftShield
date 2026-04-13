from datetime import datetime

from pydantic import BaseModel, ConfigDict


class RequestLogRead(BaseModel):
    id: int
    timestamp: datetime
    ip: str
    method: str
    path: str
    country: str
    user_agent: str
    decision: str
    reason: str

    model_config = ConfigDict(from_attributes=True)


class LogsResponse(BaseModel):
    items: list[RequestLogRead]
    total: int
    limit: int
    offset: int
