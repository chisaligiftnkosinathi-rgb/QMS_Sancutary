@echo off
SETLOCAL ENABLEDELAYEDEXPANSION

:: Spirit-led: Define backend root
set BACKEND_DIR=qms_backend

:: 1️⃣ Create folder structure
echo Creating backend folders...
mkdir %BACKEND_DIR%
mkdir %BACKEND_DIR%\api
mkdir %BACKEND_DIR%\auth
mkdir %BACKEND_DIR%\lib

:: Spirit-led: Create module folders (frontend mirrored)
set MODULES=customer_feedback document_control equipment iso_17025 iso_9001 management_review nonconformities personnel proficiency_testing quality_dashboard resources sample_logging stock_control training_competency capa audit-tracker

for %%m in (%MODULES%) do (
    mkdir %BACKEND_DIR%\api\%%m
)

:: 2️⃣ Create main.py
echo Creating main.py...
(
echo from fastapi import FastAPI
echo from fastapi.middleware.cors import CORSMiddleware
for %%m in (%MODULES%) do (
    echo from api.%%m.routes import router as %%m##_router
)
echo.
echo app = FastAPI(title="QMS Sanctuary Backend")
echo app.add_middleware(
echo     CORSMiddleware,
echo     allow_origins=["http://localhost:3000"],
echo     allow_credentials=True,
echo     allow_methods=["*"],
echo     allow_headers=["*"],
echo )
echo.
for %%m in (%MODULES%) do (
    echo app.include_router(%%m##_router)
)
echo.
echo @app.get("/")
echo async def root():
echo     return {"message": "Spirit-led QMS Backend Alive 🙏✨"}
) > %BACKEND_DIR%\main.py

:: 3️⃣ Create requirements.txt
echo Creating requirements.txt...
(
echo fastapi
echo uvicorn
echo pydantic
echo sqlalchemy
echo databases
echo psycopg2-binary
echo firebase-admin
echo python-dotenv
) > %BACKEND_DIR%\requirements.txt

:: 4️⃣ Create lib files
echo Creating lib/db.py and lib/utils.py...
(
echo from databases import Database
echo import os
echo from dotenv import load_dotenv
echo.
echo load_dotenv()
echo DATABASE_URL = os.getenv("DATABASE_URL")
echo db = Database(DATABASE_URL)
echo.
echo async def connect():
echo     await db.connect()
echo.
echo async def disconnect():
echo     await db.disconnect()
) > %BACKEND_DIR%\lib\db.py

(
echo # Utility functions placeholder
echo def sanitize(data):
echo     return data
) > %BACKEND_DIR%\lib\utils.py

:: 5️⃣ Create auth/firebase_auth.py
echo Creating auth/firebase_auth.py...
(
echo import firebase_admin
echo from firebase_admin import auth, credentials
echo from fastapi import HTTPException, Depends
echo from fastapi.security import HTTPBearer
echo.
echo cred = credentials.Certificate("firebase_service_account.json")
echo firebase_admin.initialize_app(cred)
echo.
echo security = HTTPBearer()
echo.
echo async def verify_token(token: str = Depends(security)):
echo     try:
echo         decoded = auth.verify_id_token(token.credentials)
echo         return decoded
echo     except Exception as e:
echo         raise HTTPException(status_code=401, detail=str(e))
) > %BACKEND_DIR%\auth\firebase_auth.py

:: 6️⃣ Create placeholder routes for each module
echo Creating placeholder routers...
for %%m in (%MODULES%) do (
    (
    echo from fastapi import APIRouter, Depends
    echo from auth.firebase_auth import verify_token
    echo.
    echo router = APIRouter(prefix="/%%m", tags=["%%m"])
    echo.
    echo # Spirit-led placeholder
    echo records = []
    echo.
    echo @router.get("/")
    echo async def list_items(user=Depends(verify_token)):
    echo     return {"records": records}
    echo.
    echo @router.post("/")
    echo async def create_item(item: dict, user=Depends(verify_token)):
    echo     item["id"] = len(records) + 1
    echo     records.append(item)
    echo     return {"message": "Created", "item": item}
    echo.
    echo @router.put("/{item_id}")
    echo async def update_item(item_id: int, patch: dict, user=Depends(verify_token)):
    echo     for r in records:
    echo         if r["id"] == item_id:
    echo             r.update(patch)
    echo             return {"message": "Updated", "item": r}
    echo     return {"error": "Not found"}
    echo.
    echo @router.delete("/{item_id}")
    echo async def delete_item(item_id: int, user=Depends(verify_token)):
    echo     global records
    echo     records = [r for r in records if r["id"] != item_id]
    echo     return {"message": "Deleted"}
    ) > %BACKEND_DIR%\api\%%m\routes.py
)

echo Spirit-led backend skeleton created successfully at %BACKEND_DIR%
pause
