from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.models import User, SupportRequest, UserRole
from app.schemas.schemas import SupportRequestCreate, SupportRequestResponse
from app.auth.dependencies import get_current_user
from typing import List

router = APIRouter(prefix="/support", tags=["support"])

@router.post("/", response_model=SupportRequestResponse)
def create_support_request(request_data: SupportRequestCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    new_request = SupportRequest(
        user_id=current_user.id,
        message=request_data.message
    )
    db.add(new_request)
    db.commit()
    db.refresh(new_request)
    return new_request

@router.get("/", response_model=List[SupportRequestResponse])
def get_all_support_requests(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    # Restrict to a designated "admin" user or a doctor as fallback
    if current_user.username != "admin" and current_user.role != UserRole.DOCTOR:
        raise HTTPException(status_code=403, detail="Admin access required")
        
    return db.query(SupportRequest).order_by(SupportRequest.created_at.desc()).all()
