from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import Optional, List
import enum

class UserRole(str, enum.Enum):
    PATIENT = "patient"
    DOCTOR = "doctor"
    LAB = "lab"
    PHARMACY = "pharmacy"

class UserBase(BaseModel):
    username: str
    email: EmailStr
    role: UserRole

class UserCreate(UserBase):
    password: str

class UserResponse(UserBase):
    id: int
    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse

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
    password: Optional[str] = None

class SupportRequestCreate(BaseModel):
    message: str

class SupportRequestResponse(BaseModel):
    id: int
    user_id: int
    message: str
    created_at: datetime
    class Config:
        from_attributes = True
