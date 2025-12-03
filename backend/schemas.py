from pydantic import BaseModel
from datetime import datetime

class RoomBase(BaseModel):
    pass

class RoomCreate(RoomBase):
    pass

class RoomResponse(RoomBase):
    id: str
    code_content: str
    created_at: datetime

    class Config:
        from_attributes = True

class AutocompleteRequest(BaseModel):
    code: str
    cursorPosition: int
    language: str
