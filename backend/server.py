from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
from jose import JWTError, jwt
from passlib.context import CryptContext
import secrets

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT Configuration
SECRET_KEY = os.environ.get('JWT_SECRET', secrets.token_urlsafe(32))
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24  # 24 hours

# Password hashing
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer()

# Create the main app
app = FastAPI(title="WillPay API", version="1.0.0")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# ================== Models ==================

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    business_name: str
    full_name: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: str
    business_name: str
    full_name: str
    balance: float = 0.0
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: dict

class PaymentCreate(BaseModel):
    amount: float
    currency: str = "USD"
    description: Optional[str] = None
    customer_email: Optional[str] = None

class Payment(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    amount: float
    currency: str = "USD"
    status: str = "pending"
    merchant_id: str
    merchant_name: str
    description: Optional[str] = None
    customer_email: Optional[str] = None
    deep_link_url: str = ""
    qr_code_url: str = ""
    expires_at: str = ""
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    completed_at: Optional[str] = None

class PayoutCreate(BaseModel):
    amount: float
    bank_account: str

class Payout(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    merchant_id: str
    amount: float
    bank_account: str
    status: str = "pending"
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class APIKey(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    merchant_id: str
    name: str
    key: str = Field(default_factory=lambda: f"wpk_live_{secrets.token_urlsafe(24)}")
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    last_used: Optional[str] = None

class APIKeyCreate(BaseModel):
    name: str

class Webhook(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    merchant_id: str
    url: str
    events: List[str]
    active: bool = True
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class WebhookCreate(BaseModel):
    url: str
    events: List[str]

class WebhookLog(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    webhook_id: str
    event: str
    status: str
    response_code: Optional[int] = None
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class Transaction(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    merchant_id: str
    payment_id: str
    type: str  # payment, payout, refund
    amount: float
    currency: str = "USD"
    status: str
    description: str
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class Notification(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    merchant_id: str
    title: str
    message: str
    type: str  # info, success, warning, error
    read: bool = False
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class SettingsUpdate(BaseModel):
    business_name: Optional[str] = None
    full_name: Optional[str] = None
    webhook_url: Optional[str] = None
    notify_payments: bool = True
    notify_payouts: bool = True

# ================== Auth Helpers ==================

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password: str) -> str:
    return pwd_context.hash(password)

def create_access_token(data: dict) -> str:
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        token = credentials.credentials
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id = payload.get("sub")
        if user_id is None:
            raise HTTPException(status_code=401, detail="Invalid token")
        
        user = await db.users.find_one({"id": user_id}, {"_id": 0, "password_hash": 0})
        if user is None:
            raise HTTPException(status_code=401, detail="User not found")
        return user
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")

# ================== Auth Routes ==================

@api_router.post("/auth/register", response_model=Token)
async def register(user_data: UserCreate):
    existing = await db.users.find_one({"email": user_data.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user_id = str(uuid.uuid4())
    user_doc = {
        "id": user_id,
        "email": user_data.email,
        "password_hash": get_password_hash(user_data.password),
        "business_name": user_data.business_name,
        "full_name": user_data.full_name,
        "balance": 0.0,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.users.insert_one(user_doc)
    
    # Create welcome notification
    notification = {
        "id": str(uuid.uuid4()),
        "merchant_id": user_id,
        "title": "Welcome to WillPay!",
        "message": "Your merchant account has been created. Start accepting payments today.",
        "type": "success",
        "read": False,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.notifications.insert_one(notification)
    
    access_token = create_access_token({"sub": user_id})
    user_response = {k: v for k, v in user_doc.items() if k not in ["password_hash", "_id"]}
    return {"access_token": access_token, "token_type": "bearer", "user": user_response}

@api_router.post("/auth/login", response_model=Token)
async def login(login_data: UserLogin):
    user = await db.users.find_one({"email": login_data.email})
    if not user or not verify_password(login_data.password, user.get("password_hash", "")):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    access_token = create_access_token({"sub": user["id"]})
    user_response = {k: v for k, v in user.items() if k not in ["password_hash", "_id"]}
    return {"access_token": access_token, "token_type": "bearer", "user": user_response}

@api_router.get("/auth/me")
async def get_me(current_user: dict = Depends(get_current_user)):
    return current_user

# ================== Merchant Routes ==================

@api_router.get("/merchant/profile")
async def get_merchant_profile(current_user: dict = Depends(get_current_user)):
    return current_user

@api_router.put("/merchant/profile")
async def update_merchant_profile(settings: SettingsUpdate, current_user: dict = Depends(get_current_user)):
    update_data = {k: v for k, v in settings.model_dump().items() if v is not None}
    if update_data:
        await db.users.update_one({"id": current_user["id"]}, {"$set": update_data})
    updated_user = await db.users.find_one({"id": current_user["id"]}, {"_id": 0, "password_hash": 0})
    return updated_user

@api_router.get("/merchant/balance")
async def get_merchant_balance(current_user: dict = Depends(get_current_user)):
    return {"balance": current_user.get("balance", 0.0), "currency": "USD"}

@api_router.post("/merchant/payout")
async def create_payout(payout_data: PayoutCreate, current_user: dict = Depends(get_current_user)):
    if payout_data.amount > current_user.get("balance", 0):
        raise HTTPException(status_code=400, detail="Insufficient balance")
    
    payout_id = str(uuid.uuid4())
    payout = {
        "id": payout_id,
        "merchant_id": current_user["id"],
        "amount": payout_data.amount,
        "bank_account": payout_data.bank_account,
        "status": "processing",
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.payouts.insert_one(payout)
    
    # Deduct from balance
    new_balance = current_user.get("balance", 0) - payout_data.amount
    await db.users.update_one({"id": current_user["id"]}, {"$set": {"balance": new_balance}})
    
    # Create transaction
    transaction = {
        "id": str(uuid.uuid4()),
        "merchant_id": current_user["id"],
        "payment_id": payout_id,
        "type": "payout",
        "amount": -payout_data.amount,
        "currency": "USD",
        "status": "processing",
        "description": f"Payout to {payout_data.bank_account}",
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.transactions.insert_one(transaction)
    
    # Create notification
    notification = {
        "id": str(uuid.uuid4()),
        "merchant_id": current_user["id"],
        "title": "Payout Initiated",
        "message": f"Payout of ${payout_data.amount:.2f} is being processed.",
        "type": "info",
        "read": False,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.notifications.insert_one(notification)
    
    return {k: v for k, v in payout.items() if k != "_id"}

@api_router.get("/merchant/payouts", response_model=List[dict])
async def get_payouts(current_user: dict = Depends(get_current_user)):
    payouts = await db.payouts.find({"merchant_id": current_user["id"]}, {"_id": 0}).sort("created_at", -1).to_list(100)
    return payouts

# ================== Payment Routes ==================

@api_router.post("/payments/create")
async def create_payment(payment_data: PaymentCreate, current_user: dict = Depends(get_current_user)):
    payment_id = str(uuid.uuid4())
    expires_at = (datetime.now(timezone.utc) + timedelta(minutes=10)).isoformat()
    
    base_url = os.environ.get('FRONTEND_URL', 'http://localhost:3000')
    
    payment = {
        "id": payment_id,
        "amount": payment_data.amount,
        "currency": payment_data.currency,
        "status": "pending",
        "merchant_id": current_user["id"],
        "merchant_name": current_user.get("business_name", "Merchant"),
        "description": payment_data.description,
        "customer_email": payment_data.customer_email,
        "deep_link_url": f"willpay://pay/{payment_id}",
        "qr_code_url": f"{base_url}/pay/{payment_id}",
        "expires_at": expires_at,
        "created_at": datetime.now(timezone.utc).isoformat(),
        "completed_at": None
    }
    await db.payments.insert_one(payment)
    
    return {k: v for k, v in payment.items() if k != "_id"}

@api_router.get("/payments")
async def get_payments(current_user: dict = Depends(get_current_user)):
    payments = await db.payments.find({"merchant_id": current_user["id"]}, {"_id": 0}).sort("created_at", -1).to_list(100)
    return payments

@api_router.get("/payments/{payment_id}")
async def get_payment(payment_id: str):
    payment = await db.payments.find_one({"id": payment_id}, {"_id": 0})
    if not payment:
        raise HTTPException(status_code=404, detail="Payment not found")
    return payment

@api_router.post("/payments/{payment_id}/complete")
async def complete_payment(payment_id: str):
    payment = await db.payments.find_one({"id": payment_id})
    if not payment:
        raise HTTPException(status_code=404, detail="Payment not found")
    
    if payment["status"] != "pending":
        raise HTTPException(status_code=400, detail=f"Payment is already {payment['status']}")
    
    # Check if expired
    expires_at = datetime.fromisoformat(payment["expires_at"].replace("Z", "+00:00"))
    if datetime.now(timezone.utc) > expires_at:
        await db.payments.update_one({"id": payment_id}, {"$set": {"status": "expired"}})
        raise HTTPException(status_code=400, detail="Payment has expired")
    
    completed_at = datetime.now(timezone.utc).isoformat()
    await db.payments.update_one(
        {"id": payment_id}, 
        {"$set": {"status": "completed", "completed_at": completed_at}}
    )
    
    # Add to merchant balance
    merchant = await db.users.find_one({"id": payment["merchant_id"]})
    if merchant:
        new_balance = merchant.get("balance", 0) + payment["amount"]
        await db.users.update_one({"id": payment["merchant_id"]}, {"$set": {"balance": new_balance}})
    
    # Create transaction
    transaction = {
        "id": str(uuid.uuid4()),
        "merchant_id": payment["merchant_id"],
        "payment_id": payment_id,
        "type": "payment",
        "amount": payment["amount"],
        "currency": payment["currency"],
        "status": "completed",
        "description": payment.get("description") or f"Payment from customer",
        "created_at": completed_at
    }
    await db.transactions.insert_one(transaction)
    
    # Create notification
    notification = {
        "id": str(uuid.uuid4()),
        "merchant_id": payment["merchant_id"],
        "title": "Payment Received",
        "message": f"You received a payment of ${payment['amount']:.2f} {payment['currency']}",
        "type": "success",
        "read": False,
        "created_at": completed_at
    }
    await db.notifications.insert_one(notification)
    
    updated_payment = await db.payments.find_one({"id": payment_id}, {"_id": 0})
    return updated_payment

@api_router.post("/payments/{payment_id}/expire")
async def expire_payment(payment_id: str):
    payment = await db.payments.find_one({"id": payment_id})
    if not payment:
        raise HTTPException(status_code=404, detail="Payment not found")
    
    if payment["status"] != "pending":
        raise HTTPException(status_code=400, detail=f"Payment is already {payment['status']}")
    
    await db.payments.update_one({"id": payment_id}, {"$set": {"status": "expired"}})
    
    updated_payment = await db.payments.find_one({"id": payment_id}, {"_id": 0})
    return updated_payment

# ================== Transactions Routes ==================

@api_router.get("/transactions")
async def get_transactions(current_user: dict = Depends(get_current_user)):
    transactions = await db.transactions.find({"merchant_id": current_user["id"]}, {"_id": 0}).sort("created_at", -1).to_list(100)
    return transactions

# ================== API Keys Routes ==================

@api_router.get("/apikeys")
async def get_api_keys(current_user: dict = Depends(get_current_user)):
    keys = await db.api_keys.find({"merchant_id": current_user["id"]}, {"_id": 0}).to_list(100)
    # Mask the keys for security
    for key in keys:
        key["key"] = key["key"][:12] + "..." + key["key"][-4:]
    return keys

@api_router.post("/apikeys/create")
async def create_api_key(key_data: APIKeyCreate, current_user: dict = Depends(get_current_user)):
    api_key = {
        "id": str(uuid.uuid4()),
        "merchant_id": current_user["id"],
        "name": key_data.name,
        "key": f"wpk_live_{secrets.token_urlsafe(24)}",
        "created_at": datetime.now(timezone.utc).isoformat(),
        "last_used": None
    }
    await db.api_keys.insert_one(api_key)
    
    # Return full key only on creation
    return {k: v for k, v in api_key.items() if k != "_id"}

@api_router.delete("/apikeys/{key_id}")
async def delete_api_key(key_id: str, current_user: dict = Depends(get_current_user)):
    result = await db.api_keys.delete_one({"id": key_id, "merchant_id": current_user["id"]})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="API key not found")
    return {"message": "API key deleted"}

# ================== Webhooks Routes ==================

@api_router.get("/webhooks")
async def get_webhooks(current_user: dict = Depends(get_current_user)):
    webhooks = await db.webhooks.find({"merchant_id": current_user["id"]}, {"_id": 0}).to_list(100)
    return webhooks

@api_router.post("/webhooks/create")
async def create_webhook(webhook_data: WebhookCreate, current_user: dict = Depends(get_current_user)):
    webhook = {
        "id": str(uuid.uuid4()),
        "merchant_id": current_user["id"],
        "url": webhook_data.url,
        "events": webhook_data.events,
        "active": True,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.webhooks.insert_one(webhook)
    return {k: v for k, v in webhook.items() if k != "_id"}

@api_router.delete("/webhooks/{webhook_id}")
async def delete_webhook(webhook_id: str, current_user: dict = Depends(get_current_user)):
    result = await db.webhooks.delete_one({"id": webhook_id, "merchant_id": current_user["id"]})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Webhook not found")
    return {"message": "Webhook deleted"}

@api_router.post("/webhooks/test")
async def test_webhook(current_user: dict = Depends(get_current_user)):
    # Simulate webhook test
    log = {
        "id": str(uuid.uuid4()),
        "webhook_id": "test",
        "event": "test.webhook",
        "status": "success",
        "response_code": 200,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    return {"message": "Test webhook sent", "log": log}

# ================== Notifications Routes ==================

@api_router.get("/notifications")
async def get_notifications(current_user: dict = Depends(get_current_user)):
    notifications = await db.notifications.find(
        {"merchant_id": current_user["id"]}, 
        {"_id": 0}
    ).sort("created_at", -1).to_list(50)
    return notifications

@api_router.put("/notifications/{notification_id}/read")
async def mark_notification_read(notification_id: str, current_user: dict = Depends(get_current_user)):
    await db.notifications.update_one(
        {"id": notification_id, "merchant_id": current_user["id"]},
        {"$set": {"read": True}}
    )
    return {"message": "Notification marked as read"}

@api_router.put("/notifications/read-all")
async def mark_all_notifications_read(current_user: dict = Depends(get_current_user)):
    await db.notifications.update_many(
        {"merchant_id": current_user["id"], "read": False},
        {"$set": {"read": True}}
    )
    return {"message": "All notifications marked as read"}

# ================== Dashboard Stats ==================

@api_router.get("/dashboard/stats")
async def get_dashboard_stats(current_user: dict = Depends(get_current_user)):
    merchant_id = current_user["id"]
    
    # Get payment stats
    total_payments = await db.payments.count_documents({"merchant_id": merchant_id, "status": "completed"})
    pending_payments = await db.payments.count_documents({"merchant_id": merchant_id, "status": "pending"})
    
    # Calculate total revenue
    completed_payments = await db.payments.find(
        {"merchant_id": merchant_id, "status": "completed"}, 
        {"amount": 1}
    ).to_list(1000)
    total_revenue = sum(p.get("amount", 0) for p in completed_payments)
    
    # Recent transactions count
    recent_transactions = await db.transactions.count_documents({"merchant_id": merchant_id})
    
    return {
        "total_revenue": total_revenue,
        "total_payments": total_payments,
        "pending_payments": pending_payments,
        "recent_transactions": recent_transactions,
        "balance": current_user.get("balance", 0)
    }

# ================== Status Check (existing) ==================

class StatusCheck(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class StatusCheckCreate(BaseModel):
    client_name: str

@api_router.get("/")
async def root():
    return {"message": "WillPay API v1.0"}

@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    status_dict = input.model_dump()
    status_obj = StatusCheck(**status_dict)
    doc = status_obj.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()
    _ = await db.status_checks.insert_one(doc)
    return status_obj

@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks():
    status_checks = await db.status_checks.find({}, {"_id": 0}).to_list(1000)
    for check in status_checks:
        if isinstance(check['timestamp'], str):
            check['timestamp'] = datetime.fromisoformat(check['timestamp'])
    return status_checks

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
