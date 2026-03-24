from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.models import User, Token, UserRole
from app.schemas.schemas import TokenResponse, TokenValidate
from app.auth.dependencies import get_current_user, role_required
import secrets
import qrcode
import io
import base64
from datetime import datetime, timedelta

router = APIRouter(prefix="/tokens", tags=["tokens"])

def generate_qr_code(data: str) -> str:
    qr = qrcode.QRCode(version=1, box_size=10, border=5)
    qr.add_data(data)
    qr.make(fit=True)
    img = qr.make_image(fill_color="black", back_color="white")
    
    buffered = io.BytesIO()
    img.save(buffered, format="PNG")
    return base64.b64encode(buffered.getvalue()).decode()

@router.post("/generate-token", response_model=TokenResponse)
def generate_token(
    db: Session = Depends(get_db),
    current_user: User = Depends(role_required([UserRole.PATIENT]))
):
    # Invalidate older tokens for this patient (optional but good practice)
    db.query(Token).filter(Token.patient_id == current_user.id).delete()
    
    secure_token = secrets.token_urlsafe(32)
    expiry = datetime.utcnow() + timedelta(minutes=10)
    
    new_token = Token(
        token=secure_token,
        patient_id=current_user.id,
        expiry_time=expiry
    )
    db.add(new_token)
    db.commit()
    db.refresh(new_token)
    
    qr_code = generate_qr_code(secure_token)
    
    return {
        "token": new_token.token,
        "expiry_time": new_token.expiry_time,
        "qr_code_base64": qr_code
    }

@router.post("/validate-token")
def validate_token(
    data: TokenValidate,
    db: Session = Depends(get_db)
):
    token_record = db.query(Token).filter(Token.token == data.token).first()
    
    if not token_record:
        raise HTTPException(status_code=404, detail="Token not found")
    
    if token_record.expiry_time < datetime.utcnow():
        db.delete(token_record)
        db.commit()
        raise HTTPException(status_code=400, detail="Token expired")
    
    return {"patient_id": token_record.patient_id}
