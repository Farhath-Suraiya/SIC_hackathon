from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.models import User, Token, UserRole
from app.schemas.schemas import TokenResponse, TokenValidate
from app.auth.dependencies import role_required
import secrets
import qrcode
import io
import base64
from datetime import datetime, timedelta
from pydantic import BaseModel

router = APIRouter(prefix="/tokens", tags=["tokens"])


# ✅ NEW REQUEST MODEL
class TokenRequest(BaseModel):
    expiry_value: int
    expiry_unit: str  # "minutes" | "hours"


def generate_qr_code(data: str) -> str:
    qr = qrcode.QRCode(version=1, box_size=10, border=5)
    qr.add_data(data)
    qr.make(fit=True)
    img = qr.make_image(fill_color="black", back_color="white")

    buffered = io.BytesIO()
    img.save(buffered, format="PNG")
    return base64.b64encode(buffered.getvalue()).decode()


# ✅ UPDATED TOKEN GENERATION
@router.post("/generate-token", response_model=TokenResponse)
def generate_token(
    data: TokenRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(role_required([UserRole.PATIENT]))
):
    # Validation
    if data.expiry_value <= 0:
        raise HTTPException(status_code=400, detail="Expiry value must be greater than 0")
    
    # Max expiry 24 hours
    max_seconds = 24 * 3600
    requested_seconds = data.expiry_value * 60 if data.expiry_unit == "minutes" else data.expiry_value * 3600
    
    if requested_seconds > max_seconds:
        raise HTTPException(status_code=400, detail="Max token expiry is 24 hours")

    # Remove old tokens
    db.query(Token).filter(Token.patient_id == current_user.id).delete()

    secure_token = secrets.token_urlsafe(32)

    # ✅ Dynamic expiry calculation
    if data.expiry_unit == "hours":
        delta = timedelta(hours=data.expiry_value)
    else:
        delta = timedelta(minutes=data.expiry_value)
        
    expiry = datetime.utcnow() + delta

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


# ✅ VALIDATION (UNCHANGED)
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