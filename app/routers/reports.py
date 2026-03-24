from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.models import User, Report, UserRole, Token
from app.schemas.schemas import ReportResponse
from app.auth.dependencies import get_current_user, role_required
from app.services.audit_service import log_action
from typing import Optional
import os
import shutil
from datetime import datetime

router = APIRouter(prefix="/reports", tags=["reports"])

UPLOAD_DIR = "uploads"
if not os.path.exists(UPLOAD_DIR):
    os.makedirs(UPLOAD_DIR)

# Only providers (Doctor, Lab, Pharmacy) can upload reports
@router.post("/upload-report", response_model=ReportResponse)
def upload_report(
    patient_id: Optional[int] = Form(None),
    token: Optional[str] = Form(None),
    report_type: str = Form(...),
    description: Optional[str] = Form(None),
    file: UploadFile = File(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(role_required([UserRole.DOCTOR, UserRole.LAB, UserRole.PHARMACY]))
):
    if not file:
        raise HTTPException(status_code=400, detail="No file uploaded")

    # Verify patient
    if token:
        token_record = db.query(Token).filter(Token.token == token).first()
        if not token_record:
            raise HTTPException(status_code=404, detail="Invalid or non-existent token")
        if token_record.expiry_time < datetime.utcnow():
            db.delete(token_record)
            db.commit()
            raise HTTPException(status_code=400, detail="Access token has expired")
        patient_id = token_record.patient_id
    elif patient_id:
        patient = db.query(User).filter(User.id == patient_id, User.role == UserRole.PATIENT).first()
        if not patient:
            raise HTTPException(status_code=404, detail="Patient profile not found")
    else:
        raise HTTPException(status_code=400, detail="Either patient_id or token is required for upload")
    
    # Save file
    timestamp = datetime.now().strftime("%Y%m%d%H%M%S")
    file_name = f"{timestamp}_{file.filename}"
    file_path = os.path.join(UPLOAD_DIR, file_name)
    
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    
    new_report = Report(
        patient_id=patient_id,
        uploaded_by=current_user.id,
        report_type=report_type,
        description=description,
        file_path=file_path
    )
    db.add(new_report)
    db.commit()
    db.refresh(new_report)
    
    # Log upload action
    log_action(db, current_user.id, "upload")
    
    return new_report

# Only patient can view their reports
@router.get("/", response_model=list[ReportResponse])
def get_reports(
    db: Session = Depends(get_db),
    current_user: User = Depends(role_required([UserRole.PATIENT]))
):
    reports = db.query(Report).filter(Report.patient_id == current_user.id).all()
    
    # Log view action
    log_action(db, current_user.id, "view")
    
    return reports
