from fastapi import APIRouter, Depends, HTTPException, status, Request
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.models import User, UserDevice, SecurityNotification, UserOTP
from app.schemas.schemas import UserCreate, UserResponse, Token, OTPVerify
from app.auth.security import get_password_hash, verify_password, create_access_token, ACCESS_TOKEN_EXPIRE_MINUTES
from app.services.audit_service import log_action
from datetime import datetime, timedelta
import random
import string

router = APIRouter(prefix="/auth", tags=["auth"])

def generate_otp():
    return ''.join(random.choices(string.digits, k=6))

@router.get("/login")
def login_route_info():
    return {"detail": "Use POST /auth/login with form-encoded username and password"}

@router.post("/register", response_model=UserResponse)
def register(user: UserCreate, db: Session = Depends(get_db)):
    # Explicit role validation (Pydantic does this too, but we add it for clarity as requested)
    allowed_roles = ["patient", "doctor", "lab", "pharmacy"]
    if user.role not in allowed_roles:
        raise HTTPException(status_code=400, detail=f"Invalid role. Must be one of: {', '.join(allowed_roles)}")

    db_user = db.query(User).filter(User.username == user.username).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Username already registered")
    
    hashed_password = get_password_hash(user.password)
    new_user = User(
        username=user.username,
        email=user.email,
        hashed_password=hashed_password,
        role=user.role,
        accepted_terms=0
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user

@router.post("/login", response_model=Token)
def login(request: Request, form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = db.query(User).filter(User.username == form_data.username).first()
    if not user or not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # MFA Logic: Generate OTP instead of JWT
    otp_code = generate_otp()
    expiry = datetime.utcnow() + timedelta(seconds=60)
    
    # Update or create OTP record
    db_otp = db.query(UserOTP).filter(UserOTP.user_id == user.id).first()
    if db_otp:
        db_otp.otp_code = otp_code
        db_otp.expiry_time = expiry
    else:
        db_otp = UserOTP(user_id=user.id, otp_code=otp_code, expiry_time=expiry)
        db.add(db_otp)
    
    db.commit()
    
    # Send real email via SMTP
    from app.utils.email_utils import send_otp_email
    email_sent = send_otp_email(user.email, user.username, otp_code)

    return {
        "message": "OTP sent",
        "requires_mfa": True,
        "username": user.username,
        "email": user.email,
        "otp_debug": otp_code # Only for development verification
    }

@router.post("/verify-otp", response_model=Token)
def verify_otp(data: OTPVerify, request: Request, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.username == data.username).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    db_otp = db.query(UserOTP).filter(UserOTP.user_id == user.id).first()
    if not db_otp or db_otp.otp_code != data.otp_code:
        raise HTTPException(status_code=400, detail="Invalid OTP")
    
    if db_otp.expiry_time < datetime.utcnow():
        raise HTTPException(status_code=400, detail="OTP has expired")
    
    # Success: Generate JWT
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.username, "user_id": user.id, "role": user.role.value}, 
        expires_delta=access_token_expires
    )
    
    # Clear OTP after use
    db.delete(db_otp)
    
    # Check for new device logic (moved from login to verify-otp for security)
    user_agent = request.headers.get("user-agent", "Unknown Device")
    known_device = db.query(UserDevice).filter(UserDevice.user_id == user.id, UserDevice.user_agent == user_agent).first()
    
    if not known_device:
        new_device = UserDevice(user_id=user.id, user_agent=user_agent)
        db.add(new_device)
        notification = SecurityNotification(
            user_id=user.id,
            message=f"Security Alert: A new login was detected from your account on a new device/browser ({user_agent})."
        )
        db.add(notification)
    
    db.commit()
    log_action(db, user.id, "login")
    
    return {
        "access_token": access_token, 
        "token_type": "bearer",
        "user": user,
        "requires_mfa": False
    }
