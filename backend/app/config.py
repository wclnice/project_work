from pathlib import Path

from pydantic import AliasChoices, Field
from pydantic_settings import BaseSettings, SettingsConfigDict

_PROJECT_ROOT = Path(__file__).resolve().parents[2]
_ENV_FILES = (
    _PROJECT_ROOT / ".env",
    Path(".env"),
)


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=[str(path) for path in _ENV_FILES if path.exists()] or ".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    llm_api_key: str = Field(
        default="",
        validation_alias=AliasChoices("LLM_API_KEY", "DASHSCOPE_API_KEY", "OPENAI_API_KEY"),
    )
    llm_base_url: str = "https://dashscope.aliyuncs.com/compatible-mode/v1"
    llm_model: str = "qwen-plus"

    embedding_model: str = "text-embedding-v2"

    chroma_persist_dir: str = "./data/chroma"
    database_url: str = "sqlite+aiosqlite:///./data/app.db"
    upload_dir: str = "./data/uploads"

    chunk_size: int = 512
    chunk_overlap: int = 50
    retrieval_top_k: int = 5
    embedding_batch_size: int = 25

    cors_origins: str = "http://localhost:5173,http://localhost:8000"

    chroma_collection: str = "knowledge_base"

    @property
    def cors_origin_list(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]

    def ensure_dirs(self) -> None:
        Path(self.chroma_persist_dir).mkdir(parents=True, exist_ok=True)
        Path(self.upload_dir).mkdir(parents=True, exist_ok=True)
        db_path = self.database_url.replace("sqlite+aiosqlite:///", "")
        if db_path:
            Path(db_path).parent.mkdir(parents=True, exist_ok=True)


settings = Settings()
