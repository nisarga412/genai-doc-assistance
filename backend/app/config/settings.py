# ==============================================================================
# app/config/settings.py
# ==============================================================================
# WHY THIS FILE EXISTS:
#   Centralizes all application configuration in one place using Pydantic's
#   BaseSettings. This follows the "12-factor app" methodology where config
#   comes from environment variables — making the app portable and secure.
#
# HOW IT WORKS:
#   Pydantic reads values from .env automatically via `env_file = ".env"`.
#   Every setting has a type annotation (type hint) so Pydantic validates
#   and casts values automatically (e.g. "true" -> True, "10" -> 10).
#
# WHY NOT HARDCODE CONFIG?
#   Hardcoding secrets (API keys) is a security risk. Using env vars means
#   you can change behavior without touching code — just update .env.
# ==============================================================================

from functools import lru_cache
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "Gemini Document Assistant"
    app_version: str = "1.0.0"
    app_host: str = "0.0.0.0"
    app_port: int = 8000
    debug: bool = False

    gemini_api_key: str = ""
    gemini_model: str = "gemini-3.6-flash"

    llm_temperature: float = 0.2
    llm_max_tokens: int = 2048
    llm_timeout: int = 60

    max_upload_size_mb: int = 10
    allowed_extensions: str = "pdf,docx,txt"
    cors_origins: str = "http://localhost:5173,http://localhost:3000"

    model_config = SettingsConfigDict(
        env_file=Path(__file__).resolve().parents[2] / ".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    @property
    def allowed_extensions_list(self) -> list[str]:
        """Convert comma-separated string to list for validation use."""
        return [ext.strip().lower() for ext in self.allowed_extensions.split(",")]

    @property
    def max_upload_size_bytes(self) -> int:
        """Convert MB to bytes for binary comparison."""
        return self.max_upload_size_mb * 1024 * 1024

    @property
    def cors_origins_list(self) -> list[str]:
        """Convert comma-separated CORS origins to list."""
        return [origin.strip() for origin in self.cors_origins.split(",")]


# ------------------------------------------------------------------------------
# WHY lru_cache?
#   @lru_cache makes get_settings() a singleton — the Settings object is only
#   created ONCE and reused on every call. This avoids re-reading .env on every
#   request, which would be wasteful.
#
# WHY a function instead of a global variable?
#   FastAPI's Depends() system works with callables. Using get_settings() as a
#   dependency makes it easy to override settings in tests.
# ------------------------------------------------------------------------------
@lru_cache
def get_settings() -> Settings:
    """
    Returns the cached application settings instance.

    Usage in FastAPI routes:
        from app.config.settings import get_settings
        from fastapi import Depends

        def my_route(settings: Settings = Depends(get_settings)):
            ...
    """
    return Settings()
