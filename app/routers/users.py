from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.models import User, AuditLog, SecurityNotification
from app.schemas.schemas import UserResponse, ProfileUpdate, AuditLogResponse, SecurityNotificationResponse
from app.auth.dependencies import get_current_user
from app.auth.security import get_password_hash, verify_password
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
    
    if profile_data.new_password:
        if not profile_data.current_password:
            raise HTTPException(status_code=400, detail="Current password is required to set a new password")
        if not verify_password(profile_data.current_password, current_user.hashed_password):
            raise HTTPException(status_code=400, detail="Incorrect current password")
        if profile_data.new_password != profile_data.confirm_password:
            raise HTTPException(status_code=400, detail="New password and confirm password do not match")
        current_user.hashed_password = get_password_hash(profile_data.new_password)
    
    db.commit()
    db.refresh(current_user)
    return current_user

@router.get("/activity", response_model=List[AuditLogResponse])
def get_user_activity(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    logs = db.query(AuditLog).filter(
        AuditLog.user_id == current_user.id, 
        AuditLog.action == "login"
    ).order_by(AuditLog.timestamp.desc()).limit(10).all()
    return logs

@router.get("/notifications", response_model=List[SecurityNotificationResponse])
def get_notifications(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return db.query(SecurityNotification).filter(SecurityNotification.user_id == current_user.id).order_by(SecurityNotification.created_at.desc()).all()

@router.put("/notifications/{notif_id}/read")
def read_notification(notif_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    notif = db.query(SecurityNotification).filter(SecurityNotification.id == notif_id, SecurityNotification.user_id == current_user.id).first()
    if notif:
        notif.is_read = 1
        db.commit()
    return {"status": "ok"}

@router.put("/accept-terms", response_model=UserResponse)
def accept_terms(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    current_user.accepted_terms = 1
    db.commit()
    db.refresh(current_user)
    return current_user
