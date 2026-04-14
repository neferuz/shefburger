from fastapi import APIRouter
from app.api.v1.endpoints import client, admin

api_router = APIRouter()
api_router.include_router(client.router, tags=["client"])
api_router.include_router(admin.router, prefix="/admin", tags=["admin"])
