import uuid
from datetime import datetime
from sqlalchemy import Column, String, Float, Integer, Boolean, DateTime, ForeignKey, Enum
from sqlalchemy.orm import relationship
import enum
from app.db.database import Base

class OrderStatus(str, enum.Enum):
    PENDING = "PENDING"
    CONFIRMED = "CONFIRMED"
    READY = "READY"
    SHIPPED = "SHIPPED"
    DELIVERED = "DELIVERED"
    CANCELLED = "CANCELLED"

class OrderType(str, enum.Enum):
    dine_in = "dine_in"
    delivery = "delivery"
    takeaway = "takeaway"

class MenuCacheItem(Base):
    __tablename__ = "menu_cache"
    
    ident = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    price = Column(Float)
    category_ident = Column(Integer, nullable=True)
    is_active = Column(Boolean, default=True)
    updated_at = Column(DateTime, default=datetime.utcnow)

class Order(Base):
    __tablename__ = "orders"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    customer_name = Column(String)
    customer_phone = Column(String)
    type = Column(Enum(OrderType))
    table_id = Column(Integer, nullable=True)
    status = Column(Enum(OrderStatus), default=OrderStatus.PENDING)
    rk_order_id = Column(String, nullable=True)
    rk_station_name = Column(String, nullable=True)
    courier_name = Column(String, nullable=True)
    total_amount = Column(Float)
    created_at = Column(DateTime, default=datetime.utcnow)
    sent_to_rk_at = Column(DateTime, nullable=True)
    
    # New Checkout Fields
    address = Column(String, nullable=True)
    house = Column(String, nullable=True)
    apartment = Column(String, nullable=True)
    entrance = Column(String, nullable=True)
    floor = Column(String, nullable=True)
    courier_comment = Column(String, nullable=True)
    order_comment = Column(String, nullable=True)
    payment_method = Column(String, nullable=True) # 'card' or 'cash'

    items = relationship("OrderItem", back_populates="order", cascade="all, delete-orphan")

class OrderItem(Base):
    __tablename__ = "order_items"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    order_id = Column(String, ForeignKey("orders.id"))
    dish_ident = Column(Integer)
    dish_name = Column(String)
    qty = Column(Integer)
    price = Column(Float)

    order = relationship("Order", back_populates="items")

class TelegramUser(Base):
    __tablename__ = "telegram_users"
    id = Column(Integer, primary_key=True, index=True)
    tg_id = Column(String, unique=True, index=True)
    first_name = Column(String, nullable=True)
    last_name = Column(String, nullable=True)
    username = Column(String, nullable=True)
    phone_number = Column(String, unique=True, index=True)
    created_at = Column(DateTime, default=datetime.utcnow)
