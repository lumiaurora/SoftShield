from datetime import datetime
from ipaddress import IPv4Address, IPv6Address

from pydantic import BaseModel, ConfigDict


class IPAddressPayload(BaseModel):
    ip: IPv4Address | IPv6Address


class IPListEntryRead(BaseModel):
    id: int
    ip: str
    list_type: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class IPListsResponse(BaseModel):
    blacklist: list[IPListEntryRead]
    whitelist: list[IPListEntryRead]
    precedence: str
