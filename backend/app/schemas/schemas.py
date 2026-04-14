from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime
from app.models.models import OrderStatus, OrderType

class CustomerBase(BaseModel):
    name: str
    phone: str

class OrderItemCreate(BaseModel):
    ident: int
    qty: int

class OrderCreate(BaseModel):
    customer: CustomerBase
    type: OrderType
    table_id: Optional[int] = None
    items: List[OrderItemCreate]
    address: Optional[str] = None
    house: Optional[str] = None
    apartment: Optional[str] = None
    entrance: Optional[str] = None
    floor: Optional[str] = None
    courier_comment: Optional[str] = None
    order_comment: Optional[str] = None
    payment_method: Optional[str] = "cash" # Default to cash if not specified

class OrderItemSchema(BaseModel):
    id: str
    dish_ident: int
    dish_name: str
    qty: int
    price: float

    class Config:
        from_attributes = True

class OrderRead(BaseModel):
    id: str
    customer_name: str
    customer_phone: str
    type: OrderType
    status: OrderStatus
    total_amount: float
    table_id: Optional[int] = None
    rk_order_id: Optional[str] = None
    rk_station_name: Optional[str] = None
    courier_name: Optional[str] = None
    created_at: datetime
    items: List[OrderItemSchema] = []
    # New Fields
    address: Optional[str] = None
    house: Optional[str] = None
    apartment: Optional[str] = None
    entrance: Optional[str] = None
    floor: Optional[str] = None
    courier_comment: Optional[str] = None
    order_comment: Optional[str] = None
    payment_method: Optional[str] = None

    class Config:
        from_attributes = True

class MenuResponse(BaseModel):
    ident: int
    name: str
    price: float
    category_ident: Optional[int] = None
    is_active: bool

    class Config:
        from_attributes = True

class AdminLogin(BaseModel):
    username: str
    password: str
