from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials, APIKeyHeader
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
import jwt
from app.db.session import get_db
from app.models.project import Project

api_key_header = APIKeyHeader(name="X-API-Key", auto_error=False)

async def verify_api_key(
    api_key: str = Depends(api_key_header),
    db: AsyncSession = Depends(get_db)
) -> Project:
    if not api_key:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing API Key",
        )
    stmt = select(Project).where(Project.api_key == api_key)
    result = await db.execute(stmt)
    project = result.scalar_one_or_none()
    if not project:
        raise HTTPException(status_code=403, detail="Invalid API Key")
    return project

security = HTTPBearer()

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    # TEMPORARY: Bypass authentication for local development/testing
    return "user_local_dev"
    
    # Original logic:
    # token = credentials.credentials
    # try:
    #     # Mock verification for now (accepts any valid JWT structure)
    #     payload = jwt.decode(token, options={"verify_signature": False})
    #     return payload.get("sub")
    # except Exception as e:
    #     raise HTTPException(status_code=401, detail=f"Invalid auth: {e}")
