from fastapi import Depends, Header, HTTPException, status
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.database import get_db
from app.models import SystemSetting


def require_device_api_key(
    x_api_key: str | None = Header(default=None, alias="X-API-Key"),
    db: Session = Depends(get_db),
) -> None:
    setting = (
        db.query(SystemSetting)
        .filter(SystemSetting.key == "device_api_key")
        .order_by(SystemSetting.gate_id.desc())
        .first()
    )
    expected = setting.value if setting else get_settings().device_api_key
    if not x_api_key or x_api_key != expected:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or missing device API key",
        )
