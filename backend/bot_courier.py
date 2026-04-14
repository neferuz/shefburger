import asyncio
import logging
from aiogram import Bot, Dispatcher, types, F
from aiogram.filters import Command
from aiogram.utils.keyboard import InlineKeyboardBuilder

TOKEN = "8709297643:AAEOukD5nUkQYwW54j7aCoipYpkgAFP5WG8"
# URL for the Courier App
WEBAPP_URL = "http://localhost:3002" 

bot = Bot(token=TOKEN)
dp = Dispatcher()

@dp.message(Command("start"))
async def start_cmd(message: types.Message):
    welcome_text = (
        f"👋 Привет, {message.from_user.first_name}!\n\n"
        "Добро пожаловать в **Shef-Burger Delivery**! 🛵\n\n"
        "Вы авторизованы как курьер: **Умид Рахимов**.\n"
        "Нажмите кнопку ниже, чтобы открыть панель управления заказами."
    )
    
    builder = InlineKeyboardBuilder()
    builder.row(types.InlineKeyboardButton(text="🚀 Панель Заказов", web_app=types.WebAppInfo(url=WEBAPP_URL)))
    
    await message.answer(welcome_text, reply_markup=builder.as_markup(), parse_mode="Markdown")

async def main():
    print("Courier Bot is starting...")
    await dp.start_polling(bot)

if __name__ == "__main__":
    asyncio.run(main())
