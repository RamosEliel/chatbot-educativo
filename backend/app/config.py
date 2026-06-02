from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8")

    DATABASE_URL: str = "postgresql+asyncpg://chatbot:chatbot@localhost:5433/chatbot"
    SEARXNG_URL: str = "http://localhost:8080"
    CORS_ORIGINS: list[str] = ["http://localhost:3001"]
    ENVIRONMENT: str = "development"


settings = Settings()
