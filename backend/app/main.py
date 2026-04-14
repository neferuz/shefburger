from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from apscheduler.schedulers.asyncio import AsyncIOScheduler
from app.core.config import settings
from app.api.v1.router import api_router
from app.db.database import engine, Base
from app.services.tasks import sync_menu_task, sync_stop_list_task
import asyncio

app = FastAPI(title=settings.PROJECT_NAME, version=settings.VERSION, openapi_url=f"{settings.API_V1_STR}/openapi.json")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router, prefix=settings.API_V1_STR)

scheduler = AsyncIOScheduler()

@app.on_event("startup")
async def on_startup():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
        
    scheduler.add_job(sync_menu_task, "interval", minutes=10)
    scheduler.add_job(sync_stop_list_task, "interval", minutes=1)
    scheduler.start()

@app.on_event("shutdown")
async def on_shutdown():
    scheduler.shutdown()
