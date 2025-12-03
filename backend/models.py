from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional

class Room(BaseModel):
    id: str = Field(..., alias="_id")
    code_content: str = ""
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Config:
        populate_by_name = True
