from motor.motor_asyncio import AsyncIOMotorClient
import os

# Default to local MongoDB if not specified
MONGO_URL = os.getenv("MONGO_URL", "mongodb://localhost:27017")
DB_NAME = "pair_programming_db"

client = AsyncIOMotorClient(MONGO_URL)
db = client[DB_NAME]

async def get_database():
    return db
