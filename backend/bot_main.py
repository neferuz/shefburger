import asyncio
import logging
from aiogram import Bot, Dispatcher, types, F
from aiogram.filters import Command
from aiogram.utils.keyboard import ReplyKeyboardBuilder, InlineKeyboardBuilder
from sqlalchemy import create_engine, select
from sqlalchemy.orm import sessionmaker
import sys
import os

# Add parent dir to path to import models
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from app.models.models import Base, TelegramUser

TOKEN = "8752797144:AAGVC9BlA3lzcjwFMwYLNbrhOZDFwbPqM98"
DB_URL = "sqlite:///./fastapi.db"

# Database setup
engine = create_engine(DB_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

bot = Bot(token=TOKEN)
dp = Dispatcher()

# WebApp URL (should be your public URL or local for testing)
WEBAPP_URL = "http://localhost:3000" 

@dp.message(Command("start"))
async def start_cmd(message: types.Message):
    builder = ReplyKeyboardBuilder()
    builder.row(types.KeyboardButton(text="Отправить номер телефона 📱", request_contact=True))
    
    welcome_text = (
        f"👋 Привет, {message.from_user.first_name}!\n\n"
        "Добро пожаловать в **Shef-Burger**! 🍔\n"
        "Для того чтобы вы могли делать заказы и видеть свой профиль, пожалуйста, подтвердите свой номер телефона, нажав кнопку ниже."
    )
    
    await message.answer(welcome_text, reply_markup=builder.as_markup(resize_keyboard=True), parse_mode="Markdown")

@dp.message(F.contact)
async def handle_contact(message: types.Message):
    contact = message.contact
    tg_id = str(contact.user_id)
    phone = contact.phone_number
    
    if not phone.startswith('+'):
        phone = '+' + phone

    # Save to DB
    with SessionLocal() as db:
        user = db.query(TelegramUser).filter(TelegramUser.tg_id == tg_id).first()
        if not user:
            user = TelegramUser(
                tg_id=tg_id,
                first_name=message.from_user.first_name,
                last_name=message.from_user.last_name,
                username=message.from_user.username,
                phone_number=phone
            )
            db.add(user)
        else:
            user.phone_number = phone
        db.commit()

    builder = InlineKeyboardBuilder()
    builder.row(types.InlineKeyboardButton(text="🍔 Открыть меню", web_app=types.WebAppInfo(url=WEBAPP_URL)))
    
    success_text = (
        "✅ Спасибо! Ваш номер подтвержден.\n\n"
        "Теперь вы можете перейти в наше интерактивное меню и заказать свой любимый бургер!"
    )
    
    # Remove reply keyboard and show inline button
    await message.answer(success_text, reply_markup=types.ReplyKeyboardRemove())
    await message.answer("Нажмите кнопку ниже, чтобы начать:", reply_markup=builder.as_markup())

async def main():
    # Ensure tables are created
    Base.metadata.create_all(bind=engine)
    print("Bot is starting...")
    await dp.start_polling(bot)

if __name__ == "__main__":
    asyncio.run(main())
