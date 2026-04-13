import asyncio
import logging
from dataclasses import dataclass
from datetime import datetime, timezone
from random import Random

from sqlalchemy.orm import Session

from backend.app.core.config import settings
from backend.app.core.database import SessionLocal
from backend.app.models.request_log import RequestLog
from backend.app.models.simulation import SimulationState
from backend.app.schemas.simulation import SimulationMode
from backend.app.services.rate_limiter import RateLimiterService


logger = logging.getLogger(__name__)


def utc_now() -> datetime:
    return datetime.now(timezone.utc).replace(tzinfo=None)


@dataclass(slots=True)
class TrafficBlueprint:
    ip: str
    method: str
    path: str
    country: str
    user_agent: str


class TrafficSimulatorService:
    def __init__(self) -> None:
        self._rng = Random()
        self._task: asyncio.Task | None = None
        self._rate_limiter = RateLimiterService()
        self._sticky_burst_ip = "198.51.100.44"
        self._sticky_attack_ip = "203.0.113.199"
        self._normal_pool = [
            ("12.42.18.21", "United States"),
            ("33.201.140.9", "Canada"),
            ("45.67.20.188", "Germany"),
            ("61.220.44.90", "Japan"),
            ("81.211.14.33", "Netherlands"),
            ("88.177.203.91", "France"),
            ("102.44.181.8", "South Africa"),
            ("123.19.50.178", "Singapore"),
            ("144.91.73.11", "United Kingdom"),
            ("172.16.44.120", "Finland"),
        ]
        self._burst_pool = [
            ("198.51.100.44", "United States"),
            ("198.51.100.81", "Brazil"),
            ("198.51.100.109", "Spain"),
        ]
        self._attack_pool = [
            ("203.0.113.199", "Unknown"),
            ("203.0.113.78", "Unknown"),
            ("203.0.113.250", "Unknown"),
            ("203.0.113.17", "Unknown"),
        ]
        self._normal_paths = [
            "/",
            "/pricing",
            "/docs",
            "/features",
            "/api/health",
            "/contact",
            "/status",
        ]
        self._burst_paths = [
            "/search",
            "/api/products",
            "/pricing",
            "/docs",
        ]
        self._attack_paths = [
            "/login",
            "/admin",
            "/wp-login.php",
            "/api/auth",
            "/.env",
            "/config",
        ]
        self._normal_agents = [
            "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari/605.1.15",
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/135.0.0.0",
            "Mozilla/5.0 (X11; Linux x86_64) Firefox/138.0",
            "Mozilla/5.0 (iPhone; CPU iPhone OS 18_4 like Mac OS X) Mobile/15E148",
        ]
        self._suspicious_agents = [
            "python-requests/2.32",
            "curl/8.8.0",
            "Masscan/1.3",
            "zgrab/0.x",
        ]

    async def ensure_runner(self) -> None:
        if self._task is None or self._task.done():
            self._task = asyncio.create_task(self._run_loop())

    async def shutdown(self) -> None:
        if self._task is None:
            return
        self._task.cancel()
        try:
            await self._task
        except asyncio.CancelledError:
            pass

    def get_status(self, db: Session) -> SimulationState:
        return self._get_or_create_state(db)

    def start(self, db: Session) -> SimulationState:
        state = self._get_or_create_state(db)
        state.is_running = True
        if state.mode == SimulationMode.idle.value:
            state.mode = SimulationMode.normal.value
        state.updated_at = utc_now()
        return state

    def stop(self, db: Session) -> SimulationState:
        state = self._get_or_create_state(db)
        state.is_running = False
        state.updated_at = utc_now()
        return state

    def set_mode(self, db: Session, mode: SimulationMode) -> SimulationState:
        state = self._get_or_create_state(db)
        state.mode = mode.value
        state.updated_at = utc_now()
        return state

    async def _run_loop(self) -> None:
        while True:
            sleep_seconds = 2.0
            try:
                with SessionLocal() as db:
                    state = self._get_or_create_state(db)
                    sleep_seconds = self._sleep_for_mode(state.mode)
                    if state.is_running:
                        for blueprint in self._generate_batch(state.mode):
                            timestamp = utc_now()
                            decision, reason = self._rate_limiter.evaluate_request(
                                db,
                                ip=blueprint.ip,
                                method=blueprint.method,
                                path=blueprint.path,
                                timestamp=timestamp,
                            )
                            db.add(
                                RequestLog(
                                    timestamp=timestamp,
                                    ip=blueprint.ip,
                                    method=blueprint.method,
                                    path=blueprint.path,
                                    country=blueprint.country,
                                    user_agent=blueprint.user_agent,
                                    decision=decision,
                                    reason=reason,
                                )
                            )
                        state.updated_at = utc_now()
                        db.commit()
                await asyncio.sleep(sleep_seconds)
            except asyncio.CancelledError:
                raise
            except Exception:
                logger.exception("Simulation loop failed")
                await asyncio.sleep(sleep_seconds)

    def _generate_batch(self, mode: str) -> list[TrafficBlueprint]:
        builders = {
            SimulationMode.idle.value: (0, 1, [self._build_normal_traffic]),
            SimulationMode.normal.value: (
                2,
                5,
                [self._build_normal_traffic, self._build_normal_traffic, self._build_burst_traffic],
            ),
            SimulationMode.spike.value: (
                8,
                14,
                [
                    self._build_normal_traffic,
                    self._build_normal_traffic,
                    self._build_burst_traffic,
                    self._build_attack_traffic,
                ],
            ),
            SimulationMode.attack.value: (
                18,
                settings.simulation_batch_cap,
                [
                    self._build_burst_traffic,
                    self._build_attack_traffic,
                    self._build_attack_traffic,
                    self._build_attack_traffic,
                ],
            ),
        }
        min_count, max_count, pool = builders.get(mode, builders[SimulationMode.normal.value])
        return [self._rng.choice(pool)() for _ in range(self._rng.randint(min_count, max_count))]

    def _build_normal_traffic(self) -> TrafficBlueprint:
        ip, country = self._rng.choice(self._normal_pool)
        return TrafficBlueprint(
            ip=ip,
            method=self._rng.choices(["GET", "POST"], weights=[0.85, 0.15], k=1)[0],
            path=self._rng.choice(self._normal_paths),
            country=country,
            user_agent=self._rng.choice(self._normal_agents),
        )

    def _build_burst_traffic(self) -> TrafficBlueprint:
        if self._rng.random() < 0.2:
            self._sticky_burst_ip, _ = self._rng.choice(self._burst_pool)
        ip, country = next(item for item in self._burst_pool if item[0] == self._sticky_burst_ip)
        return TrafficBlueprint(
            ip=ip,
            method=self._rng.choices(["GET", "POST"], weights=[0.6, 0.4], k=1)[0],
            path=self._rng.choice(self._burst_paths),
            country=country,
            user_agent=self._rng.choice(self._normal_agents + self._suspicious_agents[:2]),
        )

    def _build_attack_traffic(self) -> TrafficBlueprint:
        if self._rng.random() < 0.12:
            self._sticky_attack_ip, _ = self._rng.choice(self._attack_pool)
        ip, country = next(item for item in self._attack_pool if item[0] == self._sticky_attack_ip)
        return TrafficBlueprint(
            ip=ip,
            method=self._rng.choice(["GET", "POST", "HEAD", "DELETE"]),
            path=self._rng.choice(self._attack_paths),
            country=country,
            user_agent=self._rng.choice(self._suspicious_agents),
        )

    def _get_or_create_state(self, db: Session) -> SimulationState:
        state = db.get(SimulationState, 1)
        if state is not None:
            return state

        state = SimulationState(id=1, is_running=False, mode=SimulationMode.idle.value)
        db.add(state)
        db.flush()
        return state

    def _sleep_for_mode(self, mode: str) -> float:
        return {
            SimulationMode.idle.value: 2.4,
            SimulationMode.normal.value: 1.6,
            SimulationMode.spike.value: 1.0,
            SimulationMode.attack.value: 0.75,
        }.get(mode, 1.5)
