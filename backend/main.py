from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime, timedelta
import motor.motor_asyncio
from bson import ObjectId
import os

app = FastAPI(title="Employee Access Simulation", version="1.0.0")

# CORS middleware for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# MongoDB connection
MONGODB_URL = os.getenv("MONGODB_URL", "mongodb://localhost:27017")
client = motor.motor_asyncio.AsyncIOMotorClient(MONGODB_URL)
db = client.employee_access_db
employees_collection = db.employees
access_logs_collection = db.access_logs

# Pydantic models
class Employee(BaseModel):
    id: str
    access_level: int
    request_time: str
    room: str

class AccessResult(BaseModel):
    employee_id: str
    room: str
    request_time: str
    access_level: int
    status: str
    reason: str

class SimulationRequest(BaseModel):
    employees: List[Employee]

# Room configuration
ROOM_RULES = {
    "ServerRoom": {
        "min_access_level": 2,
        "open_time": "09:00",
        "close_time": "11:00",
        "cooldown_minutes": 15
    },
    "Vault": {
        "min_access_level": 3,
        "open_time": "09:00",
        "close_time": "10:00",
        "cooldown_minutes": 30
    },
    "R&D Lab": {
        "min_access_level": 1,
        "open_time": "08:00",
        "close_time": "12:00",
        "cooldown_minutes": 10
    }
}
