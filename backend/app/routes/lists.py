from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from backend.app.core.database import get_db
from backend.app.schemas.lists import IPAddressPayload, IPListsResponse
from backend.app.services.ip_manager import IPManagerService


router = APIRouter(tags=["lists"])
ip_manager = IPManagerService()


def _response_from_lists(db: Session) -> IPListsResponse:
    lists = ip_manager.get_lists(db)
    return IPListsResponse(
        blacklist=lists["blacklist"],
        whitelist=lists["whitelist"],
        precedence="Whitelist takes priority during request evaluation and adding an IP to one list removes it from the other.",
    )


@router.get("/lists", response_model=IPListsResponse)
def get_lists(db: Session = Depends(get_db)) -> IPListsResponse:
    return _response_from_lists(db)


@router.post("/lists/blacklist", response_model=IPListsResponse)
def add_blacklist(payload: IPAddressPayload, db: Session = Depends(get_db)) -> IPListsResponse:
    ip_manager.add_ip(db, str(payload.ip), IPManagerService.blacklist)
    db.commit()
    return _response_from_lists(db)


@router.delete("/lists/blacklist", response_model=IPListsResponse)
def remove_blacklist(payload: IPAddressPayload, db: Session = Depends(get_db)) -> IPListsResponse:
    ip_manager.remove_ip(db, str(payload.ip), IPManagerService.blacklist)
    db.commit()
    return _response_from_lists(db)


@router.post("/lists/whitelist", response_model=IPListsResponse)
def add_whitelist(payload: IPAddressPayload, db: Session = Depends(get_db)) -> IPListsResponse:
    ip_manager.add_ip(db, str(payload.ip), IPManagerService.whitelist)
    db.commit()
    return _response_from_lists(db)


@router.delete("/lists/whitelist", response_model=IPListsResponse)
def remove_whitelist(payload: IPAddressPayload, db: Session = Depends(get_db)) -> IPListsResponse:
    ip_manager.remove_ip(db, str(payload.ip), IPManagerService.whitelist)
    db.commit()
    return _response_from_lists(db)
