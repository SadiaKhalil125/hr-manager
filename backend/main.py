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

def time_to_minutes(time_str: str) -> int:
    """Convert time string (HH:MM) to minutes from midnight"""
    hours, minutes = map(int, time_str.split(':'))
    return hours * 60 + minutes

def is_time_in_range(request_time: str, open_time: str, close_time: str) -> bool:
    """Check if request time is within room operating hours"""
    request_minutes = time_to_minutes(request_time)
    open_minutes = time_to_minutes(open_time)
    close_minutes = time_to_minutes(close_time)
    
    return open_minutes <= request_minutes <= close_minutes

async def check_cooldown(employee_id: str, room: str, request_time: str, cooldown_minutes: int) -> bool:
    """Check if employee can access room based on cooldown period"""
    request_minutes = time_to_minutes(request_time)
    
    # Find the most recent successful access for this employee and room
    last_access = await access_logs_collection.find_one(
        {
            "employee_id": employee_id,
            "room": room,
            "status": "Granted"
        },
        sort=[("request_minutes", -1)]
    )
    
    if not last_access:
        return True  # No previous access found
    
    time_diff = request_minutes - last_access["request_minutes"]
    return time_diff >= cooldown_minutes

async def simulate_access(employee: Employee) -> AccessResult:
    """Simulate access for a single employee"""
    room_rule = ROOM_RULES.get(employee.room)
    
    if not room_rule:
        return AccessResult(
            employee_id=employee.id,
            room=employee.room,
            request_time=employee.request_time,
            access_level=employee.access_level,
            status="Denied",
            reason="Room not found"
        )
    
    # Check access level
    if employee.access_level < room_rule["min_access_level"]:
        return AccessResult(
            employee_id=employee.id,
            room=employee.room,
            request_time=employee.request_time,
            access_level=employee.access_level,
            status="Denied",
            reason=f"Access level {employee.access_level} below required level {room_rule['min_access_level']}"
        )
    
    # Check operating hours
    if not is_time_in_range(employee.request_time, room_rule["open_time"], room_rule["close_time"]):
        return AccessResult(
            employee_id=employee.id,
            room=employee.room,
            request_time=employee.request_time,
            access_level=employee.access_level,
            status="Denied",
            reason=f"Room closed. Operating hours: {room_rule['open_time']}-{room_rule['close_time']}"
        )
    
    # Check cooldown
    can_access = await check_cooldown(
        employee.id, 
        employee.room, 
        employee.request_time, 
        room_rule["cooldown_minutes"]
    )
    
    if not can_access:
        return AccessResult(
            employee_id=employee.id,
            room=employee.room,
            request_time=employee.request_time,
            access_level=employee.access_level,
            status="Denied",
            reason=f"Cooldown period active. Wait {room_rule['cooldown_minutes']} minutes between accesses"
        )
    
    # Access granted
    return AccessResult(
        employee_id=employee.id,
        room=employee.room,
        request_time=employee.request_time,
        access_level=employee.access_level,
        status="Granted",
        reason=f"Access granted to {employee.room}"
    )

@app.get("/")
async def root():
    return {"message": "Employee Access Simulation API"}

@app.get("/rooms")
async def get_rooms():
    """Get room configuration"""
    return ROOM_RULES

@app.post("/simulate", response_model=List[AccessResult])
async def simulate_employee_access(request: SimulationRequest):
    """Simulate access for multiple employees"""
    results = []
    
    # Sort employees by request time to process in chronological order
    sorted_employees = sorted(request.employees, key=lambda e: time_to_minutes(e.request_time))
    
    for employee in sorted_employees:
        result = await simulate_access(employee)
        results.append(result)
        
        # Log the access attempt
        log_entry = {
            "employee_id": employee.id,
            "room": employee.room,
            "request_time": employee.request_time,
            "request_minutes": time_to_minutes(employee.request_time),
            "access_level": employee.access_level,
            "status": result.status,
            "reason": result.reason,
            "timestamp": datetime.utcnow()
        }
        
        await access_logs_collection.insert_one(log_entry)
    
    return results

@app.get("/logs")
async def get_access_logs():
    """Get all access logs"""
    logs = []
    cursor = access_logs_collection.find({}).sort("timestamp", -1)
    async for log in cursor:
        log["_id"] = str(log["_id"])
        logs.append(log)
    return logs

@app.delete("/logs")
async def clear_logs():
    """Clear all access logs"""
    result = await access_logs_collection.delete_many({})
    return {"message": f"Deleted {result.deleted_count} log entries"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000, reload=True)