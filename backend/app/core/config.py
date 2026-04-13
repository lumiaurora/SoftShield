from pathlib import Path

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


BACKEND_DIR = Path(__file__).resolve().parents[2]


class Settings(BaseSettings):
    app_name: str = "SoftShield"
    api_prefix: str = "/api"
    database_url: str = f"sqlite:///{BACKEND_DIR / 'softshield.db'}"
    cors_origins: list[str] = Field(
        default_factory=lambda: [
            "http://localhost:5173",
            "http://127.0.0.1:5173",
        ]
    )
    rate_limit_per_minute: int = 20
    temp_ban_minutes: int = 3
    summary_window_minutes: int = 5
    simulation_batch_cap: int = 36

    model_config = SettingsConfigDict(
        env_file=".env",
        env_prefix="SOFTSHIELD_",
        case_sensitive=False,
    )


settings = Settings()
