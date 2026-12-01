from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "Agent Master API"
    api_prefix: str = "/api/v1"
    cors_origins: list[str] = ["http://localhost:3000", "http://127.0.0.1:3000"]

    # Optional external integrations (graceful fallback to local/demo mode when unset)
    llm_provider: str = "gemini"  # gemini | openai | anthropic | local
    llm_api_key: str = ""
    database_url: str = ""
    redis_url: str = ""
    alpaca_api_key: str = ""
    alpaca_secret_key: str = ""
    github_token: str = ""
    n8n_webhook_secret: str = ""

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")


settings = Settings()
