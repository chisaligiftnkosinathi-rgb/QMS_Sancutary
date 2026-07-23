from databases import Database
import os
from dotenv import load_dotenv

load_dotenv()  # load .env file

DATABASE_URL = os.getenv("DATABASE_URL")
db = Database(DATABASE_URL)

async def connect():
    await db.connect()

async def disconnect():
    await db.disconnect()
