from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from typing import List
from app.db.database import get_db
from app.core.config import settings
from app.models.models import MenuCacheItem, Order, OrderItem, OrderStatus, OrderType
from app.schemas.schemas import OrderCreate, OrderRead, MenuResponse
from sqlalchemy.orm import selectinload

router = APIRouter()

@router.get("/menu", response_model=List[MenuResponse])
async def get_menu(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(MenuCacheItem).where(MenuCacheItem.is_active == True))
    items = result.scalars().all()
    # mapping model objects into dicts or just rely on ORM conversion
    resp = []
    for item in items:
        resp.append(MenuResponse(
            ident=item.ident,
            name=item.name,
            price=item.price,
            category_ident=item.category_ident,
            is_active=item.is_active
        ))
    return resp

@router.post("/orders", response_model=OrderRead)
async def create_order(order_data: OrderCreate, db: AsyncSession = Depends(get_db)):
    # Calculate price based on cache
    total_amount = 0.0
    db_items = []
    
    for item in order_data.items:
        menu_item = await db.execute(select(MenuCacheItem).where(MenuCacheItem.ident == item.ident))
        menu_item = menu_item.scalars().first()
        
        if not menu_item or not menu_item.is_active:
            # If not in cache, we use price from the incoming request (fallback)
            # This allows placing orders even before first menu sync
            item_price = getattr(item, 'price', 0)
            item_total = item_price * item.qty
            total_amount += item_total
            db_items.append(
                OrderItem(
                    dish_ident=item.ident, 
                    dish_name=f"RK Dish {item.ident}", 
                    qty=item.qty, 
                    price=item_price
                )
            )
            continue
        
        item_total = menu_item.price * item.qty
        total_amount += item_total
        
        db_items.append(
            OrderItem(
                dish_ident=menu_item.ident,
                dish_name=menu_item.name,
                qty=item.qty,
                price=menu_item.price
            )
        )

    new_order = Order(
        customer_name=order_data.customer.name,
        customer_phone=order_data.customer.phone,
        type=order_data.type,
        table_id=order_data.table_id,
        total_amount=total_amount,
        status=OrderStatus.PENDING,
        items=db_items,
        # Checkout Data
        address=order_data.address,
        house=order_data.house,
        apartment=order_data.apartment,
        entrance=order_data.entrance,
        floor=order_data.floor,
        courier_comment=order_data.courier_comment,
        order_comment=order_data.order_comment,
        payment_method=order_data.payment_method
    )
    
    db.add(new_order)
    await db.commit()
    await db.refresh(new_order, ["items"])
    
    # Needs to be passed through ORM parser correctly, or manually crafted to response format
    # FastAPI does this automatically given OrderRead schema
    return new_order

@router.get("/orders/{order_id}")
async def get_order_status(order_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Order).where(Order.id == order_id))
    order = result.scalars().first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    return {"status": order.status}
