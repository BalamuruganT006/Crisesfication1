from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    database_url: str = "postgresql+asyncpg://crisis_db:crisis_secure_pass@localhost:5432/crisis_response"
    redis_url: str = "redis://localhost:6379"
    secret_key: str = "change-this-in-production"
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 60 * 24

    openews_url: str = "http://localhost:8080"
    ushahidi_url: str = "http://localhost:8081"
    ml_service_url: str = "http://localhost:8001"

    sentry_dsn: str = ""


settings = Settings()