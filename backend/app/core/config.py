import os
from functools import lru_cache


class Settings:
    app_name: str = os.getenv("APP_NAME", "Sentinel Gate Control API")
    app_env: str = os.getenv("APP_ENV", "development")
    database_url: str = os.getenv("DATABASE_URL", "sqlite:///./gate_control.db")
    device_api_key: str = os.getenv("DEVICE_API_KEY", "demo-device-api-key")
    cors_origins: list[str] = [
        origin.strip()
        for origin in os.getenv("CORS_ORIGINS", "http://localhost:5173").split(",")
        if origin.strip()
    ]


@lru_cache
def get_settings() -> Settings:
    return Settings()
