from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from backend.app.core.database import get_db
from backend.app.schemas.summary import SummaryResponse
from backend.app.services.threat_engine import ThreatEngineService


router = APIRouter(tags=["summary"])
threat_engine = ThreatEngineService()


@router.get("/summary", response_model=SummaryResponse)
def get_summary(db: Session = Depends(get_db)) -> SummaryResponse:
    return SummaryResponse(**threat_engine.build_summary(db))
