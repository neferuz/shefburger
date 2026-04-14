from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from typing import List
from datetime import datetime
from app.db.database import get_db
from app.models.models import Order, OrderStatus
from app.schemas.schemas import AdminLogin, OrderRead
from app.services.rkeeper import save_order, get_stations
from app.core.config import settings
from sqlalchemy.orm import selectinload

router = APIRouter()

@router.get("/stations")
async def fetch_stations():
    stations = await get_stations()
    return stations

@router.post("/login")
async def login(credentials: AdminLogin):
    if credentials.username == settings.ADMIN_USERNAME and credentials.password == settings.ADMIN_PASSWORD:
        return {"access_token": "fake-jwt-token-for-now", "token_type": "bearer"}
    raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Incorrect credentials")

@router.get("/orders", response_model=List[OrderRead])
async def list_orders(db: AsyncSession = Depends(get_db), order_status: str = "PENDING"):
    # Real implementation would use JWT security
    query = select(Order).options(selectinload(Order.items))
    if order_status != "all":
        query = query.where(Order.status == OrderStatus(order_status))
    
    result = await db.execute(query)
    orders = result.scalars().all()
    return orders

from pydantic import BaseModel

class SendToRKeeperRequest(BaseModel):
    cashier_id: str
    cashier_name: str

@router.post("/orders/{order_id}/send-to-rkeeper")
async def send_to_rkeeper(order_id: str, payload: SendToRKeeperRequest, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Order).options(selectinload(Order.items)).where(Order.id == order_id))
    order = result.scalars().first()
    
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
        
    if order.status != OrderStatus.PENDING:
        raise HTTPException(status_code=400, detail="Order is not in PENDING state")

    dishes = [{"ident": item.dish_ident, "qty": item.qty, "price": item.price} for item in order.items]
    
    try:
        # payload.cashier_id maps directly to station_code based on frontend changes
        rk_id = await save_order(dishes, str(order.table_id) if order.table_id else None, station_code=payload.cashier_id)
        order.status = OrderStatus.CONFIRMED
        order.rk_order_id = rk_id
        order.rk_station_name = payload.cashier_name
        order.sent_to_rk_at = datetime.utcnow()
        await db.commit()
        return {"success": True, "rk_order_id": rk_id}
    except Exception as e:
        # Retry logic typically happens here or handled via background worker
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/orders/{order_id}/ready")
async def mark_order_ready(order_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Order).where(Order.id == order_id))
    order = result.scalars().first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    order.status = OrderStatus.READY
    await db.commit()
    return {"success": True}

@router.post("/orders/{order_id}/cancel")
async def cancel_order(order_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Order).where(Order.id == order_id))
    order = result.scalars().first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    # If already set to RK, we'd need to send DeleteOrder XML to r_keeper
    order.status = OrderStatus.CANCELLED
    await db.commit()
    return {"success": True}

class AssignCourierRequest(BaseModel):
    courier_id: str
    courier_name: str

@router.post("/orders/{order_id}/assign-courier")
async def assign_courier(order_id: str, payload: AssignCourierRequest, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Order).where(Order.id == order_id))
    order = result.scalars().first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    order.courier_name = payload.courier_name
    await db.commit()
    return {"success": True}

@router.post("/orders/{order_id}/shipped")
async def mark_order_shipped(order_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Order).where(Order.id == order_id))
    order = result.scalars().first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    order.status = OrderStatus.SHIPPED
    await db.commit()
    return {"success": True}

@router.post("/orders/{order_id}/mark-delivered")
async def mark_delivered(order_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Order).where(Order.id == order_id))
    order = result.scalars().first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    order.status = OrderStatus.DELIVERED
    await db.commit()
    return {"success": True}

@router.get("/users/{tg_id}")
async def get_tg_user(tg_id: str, db: AsyncSession = Depends(get_db)):
    from app.models.models import TelegramUser
    result = await db.execute(select(TelegramUser).where(TelegramUser.tg_id == tg_id))
    user = result.scalars().first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return {
        "tg_id": user.tg_id,
        "phone_number": user.phone_number,
        "first_name": user.first_name
    }
