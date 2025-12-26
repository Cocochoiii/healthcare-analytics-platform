"""
MedSync Pro - Standalone API Server
Works without Redis, MongoDB, PostgreSQL - uses in-memory mock data
"""

from fastapi import FastAPI, HTTPException, Depends, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel, EmailStr
from typing import Optional, List, Dict, Any
from datetime import datetime, timedelta
import hashlib
import random
from jose import jwt, JWTError

# ==================== CONFIG ====================
SECRET_KEY = "medsync-secret-key-2024"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60

# ==================== APP ====================
app = FastAPI(
    title="MedSync Pro API",
    description="Healthcare Analytics Platform",
    version="3.0.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

security = HTTPBearer(auto_error=False)

# ==================== SCHEMAS ====================
class LoginRequest(BaseModel):
    email: EmailStr
    password: str
    remember_me: bool = False

class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "Bearer"
    expires_in: int
    user: Dict[str, Any]

# ==================== MOCK DATA ====================
USERS_DB = {
    "admin@medsync.com": {
        "id": "usr_001",
        "email": "admin@medsync.com",
        "password": "admin123",
        "first_name": "Sarah",
        "last_name": "Mitchell",
        "role": "admin",
        "department": "Administration",
        "permissions": ["read:all", "write:all", "admin:all"],
    },
    "dr.chen@medsync.com": {
        "id": "usr_002",
        "email": "dr.chen@medsync.com",
        "password": "doctor123",
        "first_name": "Michael",
        "last_name": "Chen",
        "role": "physician",
        "department": "Cardiology",
        "permissions": ["read:patients", "write:patients"],
    },
    "nurse.wilson@medsync.com": {
        "id": "usr_003",
        "email": "nurse.wilson@medsync.com",
        "password": "nurse123",
        "first_name": "Emily",
        "last_name": "Wilson",
        "role": "nurse",
        "department": "ICU",
        "permissions": ["read:patients", "read:vitals"],
    },
}

def generate_patients(count=100):
    first_names = ["James", "Maria", "Robert", "Elizabeth", "William", "Sarah", "Michael", "Jennifer", "David", "Linda"]
    last_names = ["Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis", "Rodriguez", "Martinez"]
    departments = ["Cardiology", "Neurology", "Orthopedics", "Pulmonology", "Emergency", "ICU", "Oncology", "Pediatrics"]
    diagnoses = ["Acute Myocardial Infarction", "Pneumonia", "COPD Exacerbation", "Ischemic Stroke", "Hip Fracture", "Diabetic Ketoacidosis", "Sepsis", "Heart Failure"]
    physicians = ["Dr. Chen", "Dr. Williams", "Dr. Patel", "Dr. Kim", "Dr. Rodriguez", "Dr. Thompson"]
    
    patients = []
    for i in range(count):
        risk_score = random.random()
        risk_level = "critical" if risk_score > 0.75 else "high" if risk_score > 0.5 else "medium" if risk_score > 0.25 else "low"
        status = random.choice(["critical"] if risk_score > 0.75 else ["warning", "monitoring"] if risk_score > 0.5 else ["stable", "monitoring"])
        
        patients.append({
            "id": f"pat_{str(i+1).zfill(6)}",
            "mrn": f"MRN-{100000 + i}",
            "first_name": random.choice(first_names),
            "last_name": random.choice(last_names),
            "date_of_birth": f"{random.randint(1940, 2005)}-{random.randint(1,12):02d}-{random.randint(1,28):02d}",
            "age": random.randint(18, 95),
            "gender": random.choice(["male", "female"]),
            "blood_type": random.choice(["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"]),
            "department": random.choice(departments),
            "room": f"{random.choice(['ICU', 'CAR', 'NEU', 'PUL'])}-{random.randint(100, 350)}",
            "bed": random.choice(["A", "B", "C", "D"]),
            "status": status,
            "risk_score": round(risk_score, 4),
            "risk_level": risk_level,
            "primary_diagnosis": random.choice(diagnoses),
            "attending_physician": random.choice(physicians),
            "admission_date": (datetime.now() - timedelta(days=random.randint(0, 14))).isoformat(),
        })
    return patients

def generate_alerts(count=50):
    templates = [
        {"category": "vital_sign", "title": "Heart Rate Elevated", "message": "Heart rate exceeded 120 bpm"},
        {"category": "vital_sign", "title": "Low Oxygen Saturation", "message": "SpO2 dropped below 92%"},
        {"category": "vital_sign", "title": "Hypertensive Crisis", "message": "Systolic BP exceeds 180 mmHg"},
        {"category": "medication", "title": "Medication Due", "message": "Scheduled medication pending"},
        {"category": "lab_result", "title": "Critical Lab Value", "message": "Lab results require review"},
        {"category": "clinical", "title": "Deterioration Warning", "message": "ML model predicts increased risk"},
    ]
    
    alerts = []
    for i in range(count):
        template = random.choice(templates)
        severity = random.choices(["critical", "high", "medium", "low"], weights=[10, 20, 40, 30])[0]
        status = random.choices(["active", "acknowledged", "resolved"], weights=[60, 20, 20])[0]
        
        alerts.append({
            "id": f"alert_{str(i+1).zfill(6)}",
            "patient_id": f"pat_{str(random.randint(1, 100)).zfill(6)}",
            "patient_name": f"{random.choice(['John', 'Maria', 'Robert', 'Elizabeth'])} {random.choice(['Smith', 'Garcia', 'Johnson'])}",
            "patient_room": f"ICU-{random.randint(100, 110)}",
            "severity": severity,
            "status": status,
            "category": template["category"],
            "title": template["title"],
            "message": template["message"],
            "created_at": (datetime.now() - timedelta(hours=random.randint(0, 48))).isoformat(),
            "acknowledged_at": None if status == "active" else datetime.now().isoformat(),
            "acknowledged_by": None if status == "active" else "Dr. Chen",
        })
    return sorted(alerts, key=lambda x: x["created_at"], reverse=True)

PATIENTS_DB = generate_patients(100)
ALERTS_DB = generate_alerts(50)

# ==================== AUTH HELPERS ====================
def create_token(user_id: str, token_type: str = "access") -> str:
    expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES if token_type == "access" else 60*24*7)
    payload = {"sub": user_id, "type": token_type, "exp": expire}
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)

def verify_token(token: str) -> Dict:
    try:
        return jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
    except:
        raise HTTPException(status_code=401, detail="Invalid token")

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    if not credentials:
        raise HTTPException(status_code=401, detail="Not authenticated")
    payload = verify_token(credentials.credentials)
    user_id = payload.get("sub")
    for user in USERS_DB.values():
        if user["id"] == user_id:
            return user
    raise HTTPException(status_code=401, detail="User not found")

# ==================== ROUTES ====================

@app.get("/")
async def root():
    return {"service": "MedSync Pro API", "version": "3.0.0", "status": "operational"}

@app.get("/health")
async def health():
    return {"status": "healthy", "timestamp": datetime.utcnow().isoformat()}

# Auth
@app.post("/api/v1/auth/login", response_model=TokenResponse)
async def login(request: LoginRequest):
    user = USERS_DB.get(request.email.lower())
    if not user or user["password"] != request.password:
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    access_token = create_token(user["id"], "access")
    refresh_token = create_token(user["id"], "refresh")
    
    user_response = {k: v for k, v in user.items() if k != "password"}
    user_response["created_at"] = datetime.now().isoformat()
    user_response["last_login"] = datetime.now().isoformat()
    
    return TokenResponse(
        access_token=access_token,
        refresh_token=refresh_token,
        expires_in=ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        user=user_response,
    )

@app.post("/api/v1/auth/refresh")
async def refresh(credentials: HTTPAuthorizationCredentials = Depends(security)):
    if not credentials:
        raise HTTPException(status_code=401, detail="Token required")
    payload = verify_token(credentials.credentials)
    return {"access_token": create_token(payload["sub"], "access"), "token_type": "Bearer", "expires_in": ACCESS_TOKEN_EXPIRE_MINUTES * 60}

@app.get("/api/v1/auth/me")
async def get_me(user = Depends(get_current_user)):
    return {k: v for k, v in user.items() if k != "password"}

# Patients
@app.get("/api/v1/patients")
async def get_patients(
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    search: Optional[str] = None,
    status: Optional[str] = None,
    risk_level: Optional[str] = None,
    department: Optional[str] = None,
    sort_by: str = "risk_score",
    sort_order: str = "desc",
    user = Depends(get_current_user),
):
    filtered = PATIENTS_DB.copy()
    
    if search:
        s = search.lower()
        filtered = [p for p in filtered if s in p["first_name"].lower() or s in p["last_name"].lower() or s in p["mrn"].lower()]
    if status:
        filtered = [p for p in filtered if p["status"] == status]
    if risk_level:
        filtered = [p for p in filtered if p["risk_level"] == risk_level]
    if department:
        filtered = [p for p in filtered if p["department"] == department]
    
    reverse = sort_order == "desc"
    if sort_by == "risk_score":
        filtered.sort(key=lambda x: x["risk_score"], reverse=reverse)
    elif sort_by == "name":
        filtered.sort(key=lambda x: x["last_name"], reverse=reverse)
    
    total = len(filtered)
    start = (page - 1) * limit
    patients = filtered[start:start + limit]
    
    return {
        "data": patients,
        "pagination": {"page": page, "limit": limit, "total": total, "total_pages": (total + limit - 1) // limit, "has_next": start + limit < total, "has_prev": page > 1}
    }

@app.get("/api/v1/patients/{patient_id}")
async def get_patient(patient_id: str, user = Depends(get_current_user)):
    patient = next((p for p in PATIENTS_DB if p["id"] == patient_id), None)
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")
    return patient

@app.get("/api/v1/patients/{patient_id}/vitals")
async def get_vitals(patient_id: str, hours: int = 24, user = Depends(get_current_user)):
    vitals = []
    for i in range(hours):
        ts = datetime.now() - timedelta(hours=hours-1-i)
        vitals.append({
            "id": f"v_{i}",
            "patient_id": patient_id,
            "timestamp": ts.isoformat(),
            "heart_rate": {"value": 70 + random.randint(-10, 20), "unit": "bpm", "status": "normal"},
            "blood_pressure_systolic": {"value": 120 + random.randint(-10, 20), "unit": "mmHg", "status": "normal"},
            "blood_pressure_diastolic": {"value": 80 + random.randint(-5, 10), "unit": "mmHg", "status": "normal"},
            "temperature": {"value": round(98.6 + random.uniform(-0.5, 1.5), 1), "unit": "°F", "status": "normal"},
            "respiratory_rate": {"value": 16 + random.randint(-2, 4), "unit": "/min", "status": "normal"},
            "oxygen_saturation": {"value": min(100, 96 + random.randint(-2, 4)), "unit": "%", "status": "normal"},
        })
    return {"patient_id": patient_id, "period_hours": hours, "readings_count": len(vitals), "vitals": vitals}

# Alerts
@app.get("/api/v1/alerts")
async def get_alerts(
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    severity: Optional[str] = None,
    status: Optional[str] = None,
    category: Optional[str] = None,
    user = Depends(get_current_user),
):
    filtered = ALERTS_DB.copy()
    if severity:
        filtered = [a for a in filtered if a["severity"] == severity]
    if status:
        filtered = [a for a in filtered if a["status"] == status]
    if category:
        filtered = [a for a in filtered if a["category"] == category]
    
    total = len(filtered)
    start = (page - 1) * limit
    alerts = filtered[start:start + limit]
    
    active_alerts = [a for a in ALERTS_DB if a["status"] == "active"]
    summary = {
        "critical": len([a for a in active_alerts if a["severity"] == "critical"]),
        "high": len([a for a in active_alerts if a["severity"] == "high"]),
        "medium": len([a for a in active_alerts if a["severity"] == "medium"]),
        "low": len([a for a in active_alerts if a["severity"] == "low"]),
        "total_active": len(active_alerts),
    }
    
    return {"data": alerts, "pagination": {"page": page, "limit": limit, "total": total, "total_pages": (total + limit - 1) // limit, "has_next": start + limit < total, "has_prev": page > 1}, "meta": {"summary": summary}}

@app.post("/api/v1/alerts/{alert_id}/acknowledge")
async def acknowledge_alert(alert_id: str, user = Depends(get_current_user)):
    alert = next((a for a in ALERTS_DB if a["id"] == alert_id), None)
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")
    alert["status"] = "acknowledged"
    alert["acknowledged_at"] = datetime.utcnow().isoformat()
    alert["acknowledged_by"] = f"{user['first_name']} {user['last_name']}"
    return alert

@app.post("/api/v1/alerts/{alert_id}/resolve")
async def resolve_alert(alert_id: str, user = Depends(get_current_user)):
    alert = next((a for a in ALERTS_DB if a["id"] == alert_id), None)
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")
    alert["status"] = "resolved"
    return alert

# Analytics
@app.get("/api/v1/analytics/dashboard")
async def get_dashboard(user = Depends(get_current_user)):
    total = len(PATIENTS_DB)
    critical = len([p for p in PATIENTS_DB if p["status"] == "critical"])
    high_risk = len([p for p in PATIENTS_DB if p["risk_level"] in ["critical", "high"]])
    stable = len([p for p in PATIENTS_DB if p["status"] == "stable"])
    
    departments = {}
    for p in PATIENTS_DB:
        d = p["department"]
        if d not in departments:
            departments[d] = {"id": d.lower().replace(" ", "_"), "name": d, "patient_count": 0, "critical_count": 0, "bed_capacity": random.randint(30, 60), "risk_scores": []}
        departments[d]["patient_count"] += 1
        if p["status"] == "critical":
            departments[d]["critical_count"] += 1
        departments[d]["risk_scores"].append(p["risk_score"])
    
    for d in departments.values():
        d["avg_risk_score"] = round(sum(d["risk_scores"]) / len(d["risk_scores"]), 3) if d["risk_scores"] else 0
        d["occupancy_rate"] = round(d["patient_count"] / d["bed_capacity"], 2)
        del d["risk_scores"]
    
    def gen_trend(days, base, var):
        return [{"date": (datetime.now() - timedelta(days=days-1-i)).strftime("%Y-%m-%d"), "value": base + random.randint(-var, var)} for i in range(days)]
    
    active_alerts = [a for a in ALERTS_DB if a["status"] == "active"]
    
    return {
        "timestamp": datetime.utcnow().isoformat(),
        "patients": {"total": total, "critical": critical, "high_risk": high_risk, "stable": stable, "monitoring": total - critical - stable, "avg_risk_score": round(sum(p["risk_score"] for p in PATIENTS_DB) / total, 3), "bed_occupancy": round(random.uniform(0.72, 0.88), 2)},
        "alerts": {"total_active": len(active_alerts), "by_severity": {"critical": len([a for a in active_alerts if a["severity"] == "critical"]), "high": len([a for a in active_alerts if a["severity"] == "high"]), "medium": len([a for a in active_alerts if a["severity"] == "medium"]), "low": len([a for a in active_alerts if a["severity"] == "low"])}, "avg_response_time_min": round(random.uniform(3.5, 6.5), 1), "escalation_rate": round(random.uniform(0.08, 0.15), 2)},
        "departments": list(departments.values()),
        "trends": {"admissions": gen_trend(30, 18, 8), "discharges": gen_trend(30, 15, 6), "risk_scores": [{"date": (datetime.now() - timedelta(days=29-i)).strftime("%Y-%m-%d"), "value": round(0.35 + random.uniform(-0.1, 0.15), 3)} for i in range(30)], "alerts": gen_trend(30, 45, 20)},
        "predictions": {"readmission_risk": round(random.uniform(0.06, 0.12), 3), "capacity_forecast": [round(random.uniform(0.75, 0.90), 2) for _ in range(7)], "high_risk_patients_next_24h": random.randint(8, 15)},
        "performance": {"vital_compliance_rate": round(random.uniform(0.92, 0.98), 2), "avg_length_of_stay_days": round(random.uniform(3.8, 5.2), 1), "readings_per_hour": random.randint(650, 850)},
    }

@app.get("/api/v1/analytics/realtime")
async def get_realtime(user = Depends(get_current_user)):
    return {"timestamp": datetime.utcnow().isoformat(), "active_monitoring": random.randint(60, 80), "vitals_per_minute": random.randint(45, 65), "pending_alerts": len([a for a in ALERTS_DB if a["status"] == "active"]), "system_load": round(random.uniform(0.3, 0.7), 2)}

@app.get("/api/v1/departments")
async def get_departments(user = Depends(get_current_user)):
    departments = {}
    for p in PATIENTS_DB:
        d = p["department"]
        if d not in departments:
            departments[d] = {"id": d.lower().replace(" ", "_"), "name": d, "patient_count": 0, "critical_count": 0, "bed_capacity": random.randint(30, 60), "staff_count": random.randint(15, 40)}
        departments[d]["patient_count"] += 1
        if p["status"] == "critical":
            departments[d]["critical_count"] += 1
    for d in departments.values():
        d["occupancy_rate"] = round(d["patient_count"] / d["bed_capacity"], 2)
    return list(departments.values())

@app.get("/api/v1/reports")
async def get_reports(user = Depends(get_current_user)):
    return [
        {"id": "rpt_001", "name": "Daily Operations Summary", "type": "daily", "status": "completed", "format": "pdf", "created_at": datetime.now().isoformat(), "size_bytes": 245000},
        {"id": "rpt_002", "name": "Weekly Analytics Report", "type": "weekly", "status": "completed", "format": "pdf", "created_at": (datetime.now() - timedelta(days=1)).isoformat(), "size_bytes": 1250000},
    ]

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
