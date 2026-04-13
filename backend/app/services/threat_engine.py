from datetime import datetime, timedelta, timezone

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from backend.app.core.config import settings
from backend.app.models.ban import TempBan
from backend.app.models.request_log import RequestLog
from backend.app.models.simulation import SimulationState


def utc_now() -> datetime:
    return datetime.now(timezone.utc).replace(tzinfo=None)


class ThreatEngineService:
    blocked_decisions = ("blocked_blacklist", "temp_banned")
    suspicious_decisions = ("rate_limited", "suspicious", "temp_banned", "blocked_blacklist")

    def build_summary(self, db: Session) -> dict[str, int | bool | str]:
        now = utc_now()
        recent_cutoff = now - timedelta(minutes=settings.summary_window_minutes)
        last_minute_cutoff = now - timedelta(minutes=1)

        total_recent_requests = self._count_logs(db, since=recent_cutoff)
        blocked_requests = self._count_logs(db, since=recent_cutoff, decisions=self.blocked_decisions)
        rate_limited_requests = self._count_logs(db, since=recent_cutoff, decisions=("rate_limited",))
        requests_last_minute = self._count_logs(db, since=last_minute_cutoff)

        suspicious_ip_count = (
            db.scalar(
                select(func.count(func.distinct(RequestLog.ip))).where(
                    RequestLog.timestamp >= recent_cutoff,
                    RequestLog.decision.in_(self.suspicious_decisions),
                )
            )
            or 0
        )
        active_temp_bans = (
            db.scalar(select(func.count(TempBan.id)).where(TempBan.expires_at > now)) or 0
        )
        previous_requests = (
            db.scalar(
                select(func.count(RequestLog.id)).where(
                    RequestLog.timestamp >= recent_cutoff,
                    RequestLog.timestamp < last_minute_cutoff,
                )
            )
            or 0
        )

        baseline_minutes = max(settings.summary_window_minutes - 1, 1)
        baseline_per_minute = previous_requests / baseline_minutes
        traffic_spike = requests_last_minute >= max(15, int(baseline_per_minute * 1.75) + 1)

        state = db.get(SimulationState, 1)
        simulation_mode = state.mode if state is not None else "idle"

        threat_score = min(
            100,
            (blocked_requests * 3)
            + (rate_limited_requests * 2)
            + (suspicious_ip_count * 5)
            + (active_temp_bans * 8)
            + (12 if traffic_spike else 0)
            + (8 if simulation_mode == "attack" and total_recent_requests > 0 else 0),
        )

        if threat_score >= 35:
            threat_level = "Under Attack"
        elif threat_score >= 14:
            threat_level = "Guarded"
        else:
            threat_level = "Calm"

        return {
            "total_recent_requests": total_recent_requests,
            "blocked_requests": blocked_requests,
            "rate_limited_requests": rate_limited_requests,
            "suspicious_ip_count": suspicious_ip_count,
            "active_temp_bans": active_temp_bans,
            "threat_level": threat_level,
            "threat_score": threat_score,
            "traffic_spike": traffic_spike,
            "requests_last_minute": requests_last_minute,
            "simulation_mode": simulation_mode,
        }

    def _count_logs(
        self,
        db: Session,
        *,
        since: datetime,
        decisions: tuple[str, ...] | None = None,
    ) -> int:
        query = select(func.count(RequestLog.id)).where(RequestLog.timestamp >= since)
        if decisions:
            query = query.where(RequestLog.decision.in_(decisions))
        return db.scalar(query) or 0
