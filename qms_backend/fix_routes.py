import os

modules = [
    "customer_feedback", "document_control", "equipment", "iso_17025",
    "iso_9001", "management_review", "nonconformities", "personnel",
    "proficiency_testing", "quality_dashboard", "resources", "sample_logging",
    "stock_control", "training_competency", "capa", "audit_tracker", "approved_suppliers"
]

template = """from fastapi import APIRouter, Depends
from auth.firebase_auth import verify_token

router = APIRouter(prefix="/{module}", tags=["{module}"])

records = []

@router.get("/")
async def list_items(user=Depends(verify_token)):
    return {{"records": records}}

@router.post("/")
async def create_item(item: dict, user=Depends(verify_token)):
    item["id"] = len(records) + 1
    records.append(item)
    return {{"message": "Created", "item": item}}
"""

for m in modules:
    dir_path = f"C:/Users/IMBALLY/QMS_Sanctuary/qms_backend/api/{m}"
    os.makedirs(dir_path, exist_ok=True)
    file_path = os.path.join(dir_path, "routes.py")
    with open(file_path, "w") as f:
        f.write(template.format(module=m))
