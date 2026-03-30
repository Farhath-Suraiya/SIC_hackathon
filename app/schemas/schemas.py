from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import Optional, List
import enum

from app.models.models import UserRole

class UserBase(BaseModel):
    username: str
    email: EmailStr
    role: UserRole

class UserCreate(UserBase):
    password: str

class UserResponse(UserBase):
    id: int
    accepted_terms: bool = False
    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: Optional[str] = None
    token_type: Optional[str] = None
    user: Optional[UserResponse] = None
    requires_mfa: bool = False
    message: Optional[str] = None
    username: Optional[str] = None
    email: Optional[str] = None
    otp_debug: Optional[str] = None

class OTPVerify(BaseModel):
    username: str
    otp_code: str

class TokenData(BaseModel):
    username: Optional[str] = None

class ReportBase(BaseModel):
    patient_id: int
    report_type: str
    description: Optional[str] = None

class ReportCreate(ReportBase):
    pass

class ReportResponse(ReportBase):
    id: int
    uploaded_by: int
    file_path: str
    created_at: datetime
    class Config:
        from_attributes = True

class TokenCreate(BaseModel):
    pass

class TokenResponse(BaseModel):
    token: str
    expiry_time: datetime
    qr_code_base64: Optional[str] = None
    class Config:
        from_attributes = True

class TokenValidate(BaseModel):
    token: str

class AuditLogResponse(BaseModel):
    id: int
    user_id: int
    action: str
    timestamp: datetime
    class Config:
        from_attributes = True

class ProfileUpdate(BaseModel):
    email: Optional[EmailStr] = None
    current_password: Optional[str] = None
    new_password: Optional[str] = None
    confirm_password: Optional[str] = None

class SupportRequestCreate(BaseModel):
    message: str

class SupportRequestResponse(BaseModel):
    id: int
    user_id: int
    message: str
    created_at: datetime
    class Config:
        from_attributes = True

class SecurityNotificationResponse(BaseModel):
    id: int
    user_id: int
    message: str
    is_read: int
    created_at: datetime
    class Config:
        from_attributes = True

class NotificationResponse(BaseModel):
    id: int
    user_id: int
    message: str
    is_read: int
    created_at: datetime
    class Config:
        from_attributes = True
