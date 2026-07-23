from fastapi import APIRouter, Depends
from auth.firebase_auth import verify_token

router = APIRouter(prefix="/proficiency_testing", tags=["proficiency_testing"])

records = []

@router.get("/")
async def list_items(user=Depends(verify_token)):
    return {"records": records}

@router.post("/")
async def create_item(item: dict, user=Depends(verify_token)):
    item["id"] = len(records) + 1
    records.append(item)
    return {"message": "Created", "item": item}
