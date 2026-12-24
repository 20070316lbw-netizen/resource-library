from contextlib import asynccontextmanager
import logging
from apscheduler.schedulers.background import BackgroundScheduler
from fastapi import FastAPI
from sqlalchemy import func, select

from .auth import hash_password
from .backup import create_backup, ensure_daily_backup
from .config import settings
from .db import Base, SessionLocal, engine
from .models import User, VisitStat
from .routers import admin, auth, progress, public, resources

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s")
logger = logging.getLogger(__name__)


def _bootstrap_db() -> None:
    settings.ensure_dirs()
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        if db.get(VisitStat, 1) is None:
            db.add(VisitStat(id=1, count=settings.visit_baseline))
        user_count = db.scalar(select(func.count(User.id))) or 0
        if user_count == 0:
            admin_user = User(
                username=settings.init_admin_username,
                display_name=settings.init_admin_display_name,
                role="admin",
                password_hash=hash_password(settings.init_admin_password),
                is_active=True,
            )
            db.add(admin_user)
            logger.warning(
                "Initialized default admin account '%s'. Please configure INIT_ADMIN_PASSWORD in .env.",
                settings.init_admin_username,
            )
        db.commit()
    finally:
        db.close()


@asynccontextmanager
async def lifespan(_app: FastAPI):
    _bootstrap_db()
    scheduler: BackgroundScheduler | None = None
    if settings.backup_enabled:
        ensure_daily_backup()
        scheduler = BackgroundScheduler(timezone="UTC")
        scheduler.add_job(
            create_backup,
            trigger="cron",
            hour=settings.backup_hour,
            minute=settings.backup_minute,
            kwargs={"reason": "auto"},
            id="daily_sqlite_backup",
            replace_existing=True,
        )
        scheduler.start()
        logger.info(
            "Automatic SQLite backup enabled: daily %02d:%02d UTC (keep %d snapshots).",
            settings.backup_hour,
            settings.backup_minute,
            settings.backup_retention,
        )
    try:
        yield
    finally:
        if scheduler is not None:
            scheduler.shutdown(wait=False)


app = FastAPI(
    title="湖南信息学院管理学院 · 课程思政资源库 API",
    version="1.0.0",
    lifespan=lifespan,
    docs_url="/api/docs",
    openapi_url="/api/openapi.json",
)

app.include_router(public.router)
app.include_router(auth.router)
app.include_router(resources.router)
app.include_router(progress.router)
app.include_router(admin.router)
