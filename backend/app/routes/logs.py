from fastapi import APIRouter, Depends, Query
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from backend.app.core.database import get_db
from backend.app.models.request_log import RequestLog
from backend.app.schemas.logs import LogsResponse


router = APIRouter(tags=["logs"])


@router.get("/logs", response_model=LogsResponse)
def get_logs(
    limit: int = Query(default=50, ge=1, le=200),
    offset: int = Query(default=0, ge=0),
    decision: str | None = Query(default=None),
    db: Session = Depends(get_db),
) -> LogsResponse:
    count_query = select(func.count(RequestLog.id))
    logs_query = select(RequestLog)

    if decision:
        count_query = count_query.where(RequestLog.decision == decision)
        logs_query = logs_query.where(RequestLog.decision == decision)

    total = db.scalar(count_query) or 0
    items = db.scalars(
        logs_query.order_by(RequestLog.timestamp.desc(), RequestLog.id.desc()).offset(offset).limit(limit)
    ).all()

    return LogsResponse(items=items, total=total, limit=limit, offset=offset)
