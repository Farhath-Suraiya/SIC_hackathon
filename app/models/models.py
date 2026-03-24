from sqlalchemy import Column, Integer, String, Enum, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from datetime import datetime
import enum
from app.database import Base

class UserRole(str, enum.Enum):
    PATIENT = "patient"
    DOCTOR = "doctor"
    LAB = "lab"
    PHARMACY = "pharmacy"

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True)
    email = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    role = Column(Enum(UserRole), default=UserRole.PATIENT)

    reports_owned = relationship("Report", back_populates="patient", foreign_keys="Report.patient_id")
    reports_uploaded = relationship("Report", back_populates="uploader", foreign_keys="Report.uploaded_by")
    tokens = relationship("Token", back_populates="patient")

class Report(Base):
    __tablename__ = "reports"

    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, ForeignKey("users.id"))
    uploaded_by = Column(Integer, ForeignKey("users.id"))
    report_type = Column(String)
    description = Column(String, nullable=True)
    file_path = Column(String)
    created_at = Column(DateTime, default=datetime.utcnow)

    patient = relationship("User", back_populates="reports_owned", foreign_keys=[patient_id])
    uploader = relationship("User", back_populates="reports_uploaded", foreign_keys=[uploaded_by])

class Token(Base):
    __tablename__ = "access_tokens"

    id = Column(Integer, primary_key=True, index=True)
    token = Column(String, unique=True, index=True)
    patient_id = Column(Integer, ForeignKey("users.id"))
    expiry_time = Column(DateTime)

    patient = relationship("User", back_populates="tokens")

class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    action = Column(String) # login, upload, view
    timestamp = Column(DateTime, default=datetime.utcnow)

    user = relationship("User")

class SupportRequest(Base):
    __tablename__ = "support_requests"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    message = Column(String)
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User")
