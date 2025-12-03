from fastapi import APIRouter, HTTPException, Depends
from .. import models, schemas, database
import uuid
from motor.motor_asyncio import AsyncIOMotorDatabase

router = APIRouter()

@router.post("/rooms", response_model=schemas.RoomResponse)
async def create_room(db: AsyncIOMotorDatabase = Depends(database.get_database)):
    room_id = str(uuid.uuid4())
    new_room = models.Room(id=room_id)
    
    # Insert into MongoDB
    await db["rooms"].insert_one(new_room.model_dump(by_alias=True))
    
    return new_room

@router.get("/rooms/{room_id}", response_model=schemas.RoomResponse)
async def read_room(room_id: str, db: AsyncIOMotorDatabase = Depends(database.get_database)):
    room_doc = await db["rooms"].find_one({"_id": room_id})
    
    if room_doc is None:
        raise HTTPException(status_code=404, detail="Room not found")
    
    # Map _id to id for the response
    room_doc["id"] = room_doc["_id"]
    return room_doc
