from pathlib import Path
import secrets
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    data_dir: Path = Path("/data/resource-library")
    db_filename: str = "resource-library.sqlite3"
    secret_key: str = ""
    token_expire_hours: int = 24 * 7

    init_admin_username: str = "admin"
    init_admin_password: str = "ChangeMe_2026!"
    init_admin_display_name: str = "学院管理员"

    visit_baseline: int = 203122
    max_upload_mb: int = 1024

    backup_enabled: bool = True
    backup_hour: int = 3
    backup_minute: int = 30
    backup_retention: int = 30

    cookie_secure: bool = False

    @property
    def db_dir(self) -> Path:
        return self.data_dir / "db"

    @property
    def db_path(self) -> Path:
        return self.db_dir / self.db_filename

    @property
    def media_dir(self) -> Path:
        return self.data_dir / "media"

    @property
    def audio_cache_dir(self) -> Path:
        return self.media_dir / "audio-cache"

    @property
    def uploads_dir(self) -> Path:
        return self.data_dir / "uploads"

    @property
    def backups_dir(self) -> Path:
        return self.data_dir / "backups"

    def ensure_dirs(self) -> None:
        for path in (self.data_dir, self.db_dir, self.uploads_dir, self.backups_dir, self.audio_cache_dir):
            path.mkdir(parents=True, exist_ok=True)

    def resolved_secret_key(self) -> str:
        if self.secret_key and self.secret_key.strip():
            return self.secret_key.strip()
        self.ensure_dirs()
        key_file = self.db_dir / ".jwt_secret"
        if key_file.is_file():
            existing = key_file.read_text(encoding="utf-8").strip()
            if len(existing) >= 32:
                return existing
        generated = secrets.token_urlsafe(48)
        key_file.write_text(generated, encoding="utf-8")
        try:
            key_file.chmod(0o600)
        except OSError:
            pass
        return generated


settings = Settings()
