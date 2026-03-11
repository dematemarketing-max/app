from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone
import random

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app
app = FastAPI()
api_router = APIRouter(prefix="/api")

# ============ MODELS ============

class Task(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    description: str = ""
    status: str = "pending"  # pending, running, completed, failed
    task_type: str = "automation"  # automation, research, scraping, workflow
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    updated_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    result: Optional[str] = None

class TaskCreate(BaseModel):
    title: str
    description: str = ""
    task_type: str = "automation"

class Workflow(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    description: str = ""
    nodes: List[dict] = []
    edges: List[dict] = []
    status: str = "draft"  # draft, active, paused
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    last_run: Optional[str] = None
    run_count: int = 0

class WorkflowCreate(BaseModel):
    name: str
    description: str = ""
    nodes: List[dict] = []
    edges: List[dict] = []

class ChatMessage(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    role: str  # user, assistant
    content: str
    timestamp: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class ChatInput(BaseModel):
    message: str

class ActivityLog(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    action: str
    details: str
    status: str = "info"  # info, success, warning, error
    timestamp: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

# ============ MOCK AI RESPONSES ============

def get_mock_ai_response(user_message: str) -> str:
    """Mock AI response - structured for easy Ollama integration later"""
    message_lower = user_message.lower()
    
    if any(word in message_lower for word in ["hello", "hi", "hey"]):
        return "Hello! I'm Jarvis, your AI employee. I can help you with automation tasks, research, workflow building, and browser control. What would you like me to do?"
    
    elif any(word in message_lower for word in ["fiverr", "gig", "freelance"]):
        return "I can help you find automation gigs! Here's what I'd do:\n\n1. Search Fiverr for 'AI automation' gigs\n2. Filter by top-rated sellers\n3. Analyze pricing and services\n4. Save results to a spreadsheet\n\nWould you like me to create a task for this?"
    
    elif any(word in message_lower for word in ["workflow", "automation", "automate"]):
        return "I can help build automation workflows! Popular options:\n\n- Email responder workflow\n- Lead capture to CRM\n- Social media scheduler\n- Data scraping pipeline\n\nWhich type would you like to set up?"
    
    elif any(word in message_lower for word in ["research", "find", "search"]):
        return "I'll research that for you. Creating a research task to:\n\n1. Search multiple sources\n2. Aggregate findings\n3. Generate a summary report\n\nTask will be added to your queue."
    
    elif any(word in message_lower for word in ["scrape", "extract", "data"]):
        return "Browser scraping ready! I can:\n\n- Extract product data\n- Collect contact info\n- Monitor price changes\n- Archive web pages\n\nProvide a URL to get started."
    
    elif any(word in message_lower for word in ["status", "help", "what can"]):
        return "I'm your AI automation assistant. My capabilities:\n\n- Task Management: Create & track automation jobs\n- Workflow Builder: Visual automation flows\n- Browser Control: Web scraping & form filling\n- Research: Find and summarize information\n\nAll systems operational."
    
    else:
        return f"Processing your request: '{user_message}'\n\nI'm analyzing the best approach. This could involve:\n- Creating an automation task\n- Building a workflow\n- Browser-based actions\n\nWould you like me to proceed?"

# ============ ROUTES ============

@api_router.get("/")
async def root():
    return {"message": "Jarvis AI Employee API", "status": "online"}

# System Status
@api_router.get("/system/status")
async def get_system_status():
    task_count = await db.tasks.count_documents({})
    workflow_count = await db.workflows.count_documents({})
    completed_tasks = await db.tasks.count_documents({"status": "completed"})
    
    return {
        "ai_brain": "online",
        "automation_engine": "online",
        "browser_control": "ready",
        "tasks_total": task_count,
        "workflows_total": workflow_count,
        "tasks_completed": completed_tasks,
        "uptime": "99.9%",
        "cpu_usage": random.randint(15, 35),
        "memory_usage": random.randint(40, 60)
    }

# Tasks CRUD
@api_router.post("/tasks", response_model=Task)
async def create_task(input: TaskCreate):
    task = Task(**input.model_dump())
    doc = task.model_dump()
    await db.tasks.insert_one(doc)
    
    # Log activity
    log = ActivityLog(action="Task Created", details=f"New task: {task.title}", status="info")
    await db.activity_logs.insert_one(log.model_dump())
    
    return task

@api_router.get("/tasks", response_model=List[Task])
async def get_tasks():
    tasks = await db.tasks.find({}, {"_id": 0}).sort("created_at", -1).to_list(100)
    return tasks

@api_router.get("/tasks/{task_id}", response_model=Task)
async def get_task(task_id: str):
    task = await db.tasks.find_one({"id": task_id}, {"_id": 0})
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    return task

@api_router.patch("/tasks/{task_id}")
async def update_task_status(task_id: str, status: str):
    result = await db.tasks.update_one(
        {"id": task_id},
        {"$set": {"status": status, "updated_at": datetime.now(timezone.utc).isoformat()}}
    )
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Task not found")
    
    log = ActivityLog(action="Task Updated", details=f"Task {task_id[:8]} status: {status}", status="success")
    await db.activity_logs.insert_one(log.model_dump())
    
    return {"message": "Task updated"}

@api_router.post("/tasks/{task_id}/run")
async def run_task(task_id: str):
    task = await db.tasks.find_one({"id": task_id}, {"_id": 0})
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    
    # Simulate task execution
    await db.tasks.update_one(
        {"id": task_id},
        {"$set": {"status": "running", "updated_at": datetime.now(timezone.utc).isoformat()}}
    )
    
    # Mock completion after "execution"
    result = f"Task '{task['title']}' executed successfully. Results saved."
    await db.tasks.update_one(
        {"id": task_id},
        {"$set": {"status": "completed", "result": result, "updated_at": datetime.now(timezone.utc).isoformat()}}
    )
    
    log = ActivityLog(action="Task Executed", details=f"Completed: {task['title']}", status="success")
    await db.activity_logs.insert_one(log.model_dump())
    
    return {"message": "Task executed", "result": result}

@api_router.delete("/tasks/{task_id}")
async def delete_task(task_id: str):
    result = await db.tasks.delete_one({"id": task_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Task not found")
    return {"message": "Task deleted"}

# Workflows CRUD
@api_router.post("/workflows", response_model=Workflow)
async def create_workflow(input: WorkflowCreate):
    workflow = Workflow(**input.model_dump())
    doc = workflow.model_dump()
    await db.workflows.insert_one(doc)
    
    log = ActivityLog(action="Workflow Created", details=f"New workflow: {workflow.name}", status="info")
    await db.activity_logs.insert_one(log.model_dump())
    
    return workflow

@api_router.get("/workflows", response_model=List[Workflow])
async def get_workflows():
    workflows = await db.workflows.find({}, {"_id": 0}).sort("created_at", -1).to_list(100)
    return workflows

@api_router.get("/workflows/{workflow_id}", response_model=Workflow)
async def get_workflow(workflow_id: str):
    workflow = await db.workflows.find_one({"id": workflow_id}, {"_id": 0})
    if not workflow:
        raise HTTPException(status_code=404, detail="Workflow not found")
    return workflow

@api_router.patch("/workflows/{workflow_id}")
async def update_workflow(workflow_id: str, input: WorkflowCreate):
    result = await db.workflows.update_one(
        {"id": workflow_id},
        {"$set": {**input.model_dump()}}
    )
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Workflow not found")
    return {"message": "Workflow updated"}

@api_router.post("/workflows/{workflow_id}/run")
async def run_workflow(workflow_id: str):
    workflow = await db.workflows.find_one({"id": workflow_id}, {"_id": 0})
    if not workflow:
        raise HTTPException(status_code=404, detail="Workflow not found")
    
    await db.workflows.update_one(
        {"id": workflow_id},
        {"$set": {"status": "active", "last_run": datetime.now(timezone.utc).isoformat()}, "$inc": {"run_count": 1}}
    )
    
    log = ActivityLog(action="Workflow Executed", details=f"Running: {workflow['name']}", status="success")
    await db.activity_logs.insert_one(log.model_dump())
    
    return {"message": "Workflow executed"}

@api_router.delete("/workflows/{workflow_id}")
async def delete_workflow(workflow_id: str):
    result = await db.workflows.delete_one({"id": workflow_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Workflow not found")
    return {"message": "Workflow deleted"}

# Chat
@api_router.post("/chat", response_model=ChatMessage)
async def chat(input: ChatInput):
    # Save user message
    user_msg = ChatMessage(role="user", content=input.message)
    await db.chat_messages.insert_one(user_msg.model_dump())
    
    # Get AI response
    ai_response = get_mock_ai_response(input.message)
    assistant_msg = ChatMessage(role="assistant", content=ai_response)
    await db.chat_messages.insert_one(assistant_msg.model_dump())
    
    return assistant_msg

@api_router.get("/chat/history", response_model=List[ChatMessage])
async def get_chat_history():
    messages = await db.chat_messages.find({}, {"_id": 0}).sort("timestamp", -1).to_list(50)
    return list(reversed(messages))

@api_router.delete("/chat/clear")
async def clear_chat():
    await db.chat_messages.delete_many({})
    return {"message": "Chat history cleared"}

# Activity Logs
@api_router.get("/logs", response_model=List[ActivityLog])
async def get_activity_logs():
    logs = await db.activity_logs.find({}, {"_id": 0}).sort("timestamp", -1).to_list(100)
    return logs

@api_router.delete("/logs/clear")
async def clear_logs():
    await db.activity_logs.delete_many({})
    return {"message": "Logs cleared"}

# Include router
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
