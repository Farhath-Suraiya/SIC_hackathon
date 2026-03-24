from sqlalchemy.orm import Session
from app.models.models import AuditLog

def log_action(db: Session, user_id: int, action: str):
    new_log = AuditLog(
        user_id=user_id,
        action=action
    )
    db.add(new_log)
    db.commit()
