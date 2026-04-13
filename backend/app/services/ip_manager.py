from sqlalchemy import select
from sqlalchemy.orm import Session

from backend.app.models.ip_list import IPList


class IPManagerService:
    blacklist = "blacklist"
    whitelist = "whitelist"

    def get_lists(self, db: Session) -> dict[str, list[IPList]]:
        blacklist = db.scalars(
            select(IPList).where(IPList.list_type == self.blacklist).order_by(IPList.created_at.desc())
        ).all()
        whitelist = db.scalars(
            select(IPList).where(IPList.list_type == self.whitelist).order_by(IPList.created_at.desc())
        ).all()
        return {"blacklist": blacklist, "whitelist": whitelist}

    def get_list_status(self, db: Session, ip: str) -> str | None:
        entry = db.scalar(
            select(IPList)
            .where(IPList.ip == ip)
            .order_by(IPList.list_type.desc())
            .limit(1)
        )
        if entry is None:
            return None
        return entry.list_type

    def add_ip(self, db: Session, ip: str, list_type: str) -> IPList:
        opposite = self.whitelist if list_type == self.blacklist else self.blacklist
        opposite_entries = db.scalars(
            select(IPList).where(IPList.ip == ip, IPList.list_type == opposite)
        ).all()
        for entry in opposite_entries:
            db.delete(entry)

        existing = db.scalar(
            select(IPList).where(IPList.ip == ip, IPList.list_type == list_type).limit(1)
        )
        if existing is not None:
            return existing

        entry = IPList(ip=ip, list_type=list_type)
        db.add(entry)
        db.flush()
        db.refresh(entry)
        return entry

    def remove_ip(self, db: Session, ip: str, list_type: str) -> bool:
        entry = db.scalar(
            select(IPList).where(IPList.ip == ip, IPList.list_type == list_type).limit(1)
        )
        if entry is None:
            return False
        db.delete(entry)
        return True
