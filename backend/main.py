from fastapi import FastAPI, WebSocket, WebSocketDisconnect, Depends
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from . import database, websocket_manager
from .routers import rooms, autocomplete
import os
from motor.motor_asyncio import AsyncIOMotorDatabase

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(rooms.router)
app.include_router(autocomplete.router)

# Serve room.html for /room/{room_id}
@app.get("/room/{room_id}")
async def get_room_ui(room_id: str):
    return FileResponse(os.path.join("frontend", "room.html"))

@app.websocket("/ws/{room_id}")
async def websocket_endpoint(websocket: WebSocket, room_id: str, db: AsyncIOMotorDatabase = Depends(database.get_database)):
    await websocket_manager.manager.connect(websocket, room_id)
    try:
        while True:
            data = await websocket.receive_text()
            
            # Persist to MongoDB
            await db["rooms"].update_one(
                {"_id": room_id},
                {"$set": {"code_content": data}}
            )
            
            await websocket_manager.manager.broadcast(data, room_id, websocket)
    except WebSocketDisconnect:
        websocket_manager.manager.disconnect(websocket, room_id)


