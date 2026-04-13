from pydantic import BaseModel

from backend.app.schemas.simulation import SimulationMode


class SummaryResponse(BaseModel):
    total_recent_requests: int
    blocked_requests: int
    rate_limited_requests: int
    suspicious_ip_count: int
    active_temp_bans: int
    threat_level: str
    threat_score: int
    traffic_spike: bool
    requests_last_minute: int
    simulation_mode: SimulationMode
