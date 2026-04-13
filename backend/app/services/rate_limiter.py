from datetime import datetime, timedelta, timezone

from sqlalchemy import select
from sqlalchemy.orm import Session

from backend.app.core.config import settings
from backend.app.models.ban import TempBan
from backend.app.models.rate_limit import RateLimitState
from backend.app.services.ip_manager import IPManagerService


def utc_now() -> datetime:
    return datetime.now(timezone.utc).replace(tzinfo=None)


class RateLimiterService:
    suspicious_paths = {
        "/login",
        "/admin",
        "/wp-login.php",
        "/api/auth",
        "/.env",
        "/config",
    }

    def __init__(self, ip_manager: IPManagerService | None = None) -> None:
        self.ip_manager = ip_manager or IPManagerService()

    def evaluate_request(
        self,
        db: Session,
        *,
        ip: str,
        method: str,
        path: str,
        timestamp: datetime | None = None,
    ) -> tuple[str, str]:
        now = timestamp or utc_now()
        list_status = self.ip_manager.get_list_status(db, ip)

        if list_status == IPManagerService.whitelist:
            return "allowed_whitelist", "IP on whitelist"

        if list_status == IPManagerService.blacklist:
            return "blocked_blacklist", "IP on blacklist"

        active_ban = db.scalar(
            select(TempBan).where(TempBan.ip == ip, TempBan.expires_at > now).limit(1)
        )
        if active_ban is not None:
            return "temp_banned", "temporary ban active"

        state = self._get_or_create_state(db, ip=ip, now=now)
        if now - state.window_start >= timedelta(minutes=1):
            state.window_start = now
            state.request_count = 0
            state.strike_count = max(state.strike_count - 1, 0)

        state.request_count += 1
        state.updated_at = now

        overflow = state.request_count - settings.rate_limit_per_minute
        suspicious_pattern = self._is_suspicious_pattern(
            method=method,
            path=path,
            request_count=state.request_count,
        )

        if overflow > 0:
            state.strike_count += 1

            if overflow >= 8 or state.strike_count >= 3:
                self._apply_temp_ban(
                    db,
                    ip=ip,
                    reason="repeated abuse triggered temporary ban",
                    expires_at=now + timedelta(minutes=settings.temp_ban_minutes),
                )
                return "temp_banned", "temporary ban active"

            if overflow >= 4 or suspicious_pattern:
                return "suspicious", "suspicious burst pattern"

            return "rate_limited", "exceeded per-minute threshold"

        if suspicious_pattern and state.request_count >= max(8, settings.rate_limit_per_minute // 2):
            return "suspicious", "suspicious burst pattern"

        return "allowed", "within rate limit"

    def _is_suspicious_pattern(self, *, method: str, path: str, request_count: int) -> bool:
        hot_method = method in {"POST", "PUT", "DELETE", "HEAD"}
        hot_path = path in self.suspicious_paths
        return hot_path and hot_method and request_count >= 10

    def _apply_temp_ban(self, db: Session, *, ip: str, reason: str, expires_at: datetime) -> TempBan:
        ban = db.scalar(select(TempBan).where(TempBan.ip == ip).limit(1))
        if ban is None:
            ban = TempBan(ip=ip, reason=reason, expires_at=expires_at)
            db.add(ban)
            db.flush()
            return ban

        ban.reason = reason
        ban.expires_at = expires_at
        return ban

    def _get_or_create_state(self, db: Session, *, ip: str, now: datetime) -> RateLimitState:
        # Keeping the counter access behind a helper makes it easier to swap the
        # SQLite implementation for Redis-backed windows in a future proxy mode.
        state = db.scalar(select(RateLimitState).where(RateLimitState.ip == ip).limit(1))
        if state is not None:
            return state

        state = RateLimitState(ip=ip, window_start=now, request_count=0, strike_count=0, updated_at=now)
        db.add(state)
        db.flush()
        return state
