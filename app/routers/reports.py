from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.models import User, Report, UserRole, Token, Notification  # ✅ now valid
from app.schemas.schemas import ReportResponse
from app.auth.dependencies import role_required
from app.services.audit_service import log_action
from typing import Optional
import os
import shutil
from datetime import datetime

router = APIRouter(prefix="/reports", tags=["reports"])

UPLOAD_DIR = "uploads"
if not os.path.exists(UPLOAD_DIR):
    os.makedirs(UPLOAD_DIR)


@router.post("/upload-report", response_model=ReportResponse)
def upload_report(
    patient_id: Optional[int] = Form(None),
    token: Optional[str] = Form(None),
    report_type: str = Form(...),
    description: Optional[str] = Form(None),
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(role_required([UserRole.DOCTOR, UserRole.LAB, UserRole.PHARMACY]))
):
    # Validate file
    if not file:
        raise HTTPException(status_code=400, detail="No file uploaded")

    # Validate patient via token OR ID
    if token:
        token_record = db.query(Token).filter(Token.token == token).first()

        if not token_record:
            raise HTTPException(status_code=404, detail="Invalid token")

        if token_record.expiry_time < datetime.utcnow():
            db.delete(token_record)
            db.commit()
            raise HTTPException(status_code=400, detail="Token expired")

        patient_id = token_record.patient_id

    elif patient_id:
        patient = db.query(User).filter(
            User.id == patient_id,
            User.role == UserRole.PATIENT
        ).first()

        if not patient:
            raise HTTPException(status_code=404, detail="Patient not found")

    else:
        raise HTTPException(status_code=400, detail="Provide patient_id or token")

    # Save file
    timestamp = datetime.now().strftime("%Y%m%d%H%M%S")
    file_name = f"{timestamp}_{file.filename}"
    file_path = os.path.join(UPLOAD_DIR, file_name)

    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    # Save report
    new_report = Report(
        patient_id=patient_id,
        uploaded_by=current_user.id,
        report_type=report_type,
        description=description,
        file_path=file_path
    )

    db.add(new_report)

    # ✅ CREATE NOTIFICATION (FIXED)
    notification = Notification(
        user_id=patient_id,
        message=f"{current_user.role.value.capitalize()} uploaded a {report_type} report."
    )

    db.add(notification)

    db.commit()
    db.refresh(new_report)

    # Audit log
    log_action(db, current_user.id, "upload")

    return new_report


@router.get("/", response_model=list[ReportResponse])
def get_reports(
    db: Session = Depends(get_db),
    current_user: User = Depends(role_required([UserRole.PATIENT]))
):
    reports = db.query(Report).filter(
        Report.patient_id == current_user.id
    ).all()

    log_action(db, current_user.id, "view")

    return reports