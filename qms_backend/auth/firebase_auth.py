import firebase_admin
from firebase_admin import auth, credentials
from fastapi import HTTPException, Depends
from fastapi.security import HTTPBearer

cred = credentials.Certificate("firebase_service_account.json")
firebase_admin.initialize_app(cred)

security = HTTPBearer()

async def verify_token(token: str = Depends(security)):
    try:
        decoded = auth.verify_id_token(token.credentials)
        return decoded
    except Exception as e:
        raise HTTPException(status_code=401, detail=str(e))
