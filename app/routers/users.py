from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.models import User, AuditLog
from app.schemas.schemas import UserResponse, ProfileUpdate, AuditLogResponse
from app.auth.dependencies import get_current_user
from app.auth.security import get_password_hash
from typing import List

router = APIRouter(prefix="/users", tags=["users"])

@router.get("/profile", response_model=UserResponse)
def get_profile(current_user: User = Depends(get_current_user)):
    return current_user

@router.put("/profile", response_model=UserResponse)
def update_profile(profile_data: ProfileUpdate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    if profile_data.email:
        existing = db.query(User).filter(User.email == profile_data.email, User.id != current_user.id).first()
        if existing:
            raise HTTPException(status_code=400, detail="Email already registered")
        current_user.email = profile_data.email
    
    if profile_data.password:
        current_user.hashed_password = get_password_hash(profile_data.password)
    
    db.commit()
    db.refresh(current_user)
    return current_user

@router.get("/activity", response_model=List[AuditLogResponse])
def get_user_activity(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    # Return last 10 login activities
    logs = db.query(AuditLog).filter(
        AuditLog.user_id == current_user.id, 
        AuditLog.action == "login"
    ).order_by(AuditLog.timestamp.desc()).limit(10).all()
    return logs
