from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# Import routers for each module
from api.customer_feedback.routes import router as customer_feedback_router
from api.document_control.routes import router as document_control_router
from api.equipment.routes import router as equipment_router
from api.iso_17025.routes import router as iso_17025_router
from api.iso_9001.routes import router as iso_9001_router
from api.management_review.routes import router as management_review_router
from api.nonconformities.routes import router as nonconformities_router
from api.personnel.routes import router as personnel_router
from api.proficiency_testing.routes import router as proficiency_testing_router
from api.quality_dashboard.routes import router as quality_dashboard_router
from api.resources.routes import router as resources_router
from api.sample_logging.routes import router as sample_logging_router
from api.stock_control.routes import router as stock_control_router
from api.training_competency.routes import router as training_competency_router
from api.capa.routes import router as capa_router
from api.audit_tracker.routes import router as audit_tracker_router

app = FastAPI(title="QMS Sanctuary Backend")

# CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include all routers
app.include_router(customer_feedback_router)
app.include_router(document_control_router)
app.include_router(equipment_router)
app.include_router(iso_17025_router)
app.include_router(iso_9001_router)
app.include_router(management_review_router)
app.include_router(nonconformities_router)
app.include_router(personnel_router)
app.include_router(proficiency_testing_router)
app.include_router(quality_dashboard_router)
app.include_router(resources_router)
app.include_router(sample_logging_router)
app.include_router(stock_control_router)
app.include_router(training_competency_router)
app.include_router(capa_router)
app.include_router(audit_tracker_router)

@app.get("/")
async def root():
    return {"message": "Spirit-led QMS Backend Alive 🙏✨"}
