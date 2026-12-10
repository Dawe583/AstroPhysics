"""Versioned workspace snapshot sync endpoints."""

from __future__ import annotations

import json
import re
from datetime import datetime
from typing import Any

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from sqlalchemy import delete, desc, func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session as OrmSession

from .deps import get_current_user, get_db
from .models import User, WorkspaceSnapshot

workspace_router = APIRouter(prefix="/api/workspace", tags=["workspace"])

_SLOT_RE = re.compile(r"^[A-Za-z0-9._-]+$")
_MAX_PAYLOAD_BYTES = 512 * 1024
_DEFAULT_HISTORY_LIMIT = 20
_MAX_HISTORY_LIMIT = 100
_MAX_SNAPSHOTS_PER_SLOT = 100
_MAX_SLOTS_PER_USER = 100


class SnapshotSaveRequest(BaseModel):
    base_version: int | None = None
    payload: Any


class SnapshotLatestResponse(BaseModel):
    slot: str
    version: int
    payload: Any
    created_at: str


class SnapshotSaveResponse(BaseModel):
    slot: str
    version: int
    payload: Any
    created_at: str


class SnapshotHistoryItem(BaseModel):
    version: int
    size: int
    created_at: str


class SnapshotHistoryResponse(BaseModel):
    slot: str
    snapshots: list[SnapshotHistoryItem]


def _validate_slot(value: str) -> str:
    slot = value.strip()
    if not 1 <= len(slot) <= 64 or not _SLOT_RE.fullmatch(slot):
        raise HTTPException(
            status.HTTP_422_UNPROCESSABLE_CONTENT, "Invalid workspace slot"
        )
    return slot


def _iso(created_at: datetime) -> str:
    return created_at.isoformat()


def _latest_snapshot(
    db: OrmSession, user_id: Any, slot: str
) -> WorkspaceSnapshot | None:
    return db.scalar(
        select(WorkspaceSnapshot)
        .where(
            WorkspaceSnapshot.user_id == user_id,
            WorkspaceSnapshot.slot == slot,
        )
        .order_by(desc(WorkspaceSnapshot.version))
        .limit(1)
    )


@workspace_router.get("/{slot}/latest")
def read_latest_snapshot(
    slot: str,
    user: User = Depends(get_current_user),
    db: OrmSession = Depends(get_db),
) -> SnapshotLatestResponse:
    slot = _validate_slot(slot)
    current = _latest_snapshot(db, user.id, slot)
    if current is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "No snapshot found")
    return SnapshotLatestResponse(
        slot=slot,
        version=current.version,
        payload=json.loads(current.payload),
        created_at=_iso(current.created_at),
    )


@workspace_router.put(
    "/{slot}",
    status_code=status.HTTP_201_CREATED,
    response_model=None,
    responses={201: {"model": SnapshotSaveResponse}},
)
def save_snapshot(
    slot: str,
    body: SnapshotSaveRequest,
    user: User = Depends(get_current_user),
    db: OrmSession = Depends(get_db),
) -> SnapshotSaveResponse | JSONResponse:
    slot = _validate_slot(slot)
    try:
        data = json.dumps(
            body.payload, ensure_ascii=False, separators=(",", ":")
        ).encode("utf-8")
    except UnicodeEncodeError:
        raise HTTPException(
            status.HTTP_422_UNPROCESSABLE_CONTENT, "Payload is not valid UTF-8 text"
        ) from None
    if len(data) > _MAX_PAYLOAD_BYTES:
        raise HTTPException(status.HTTP_413_CONTENT_TOO_LARGE, "Payload too large")
    current = _latest_snapshot(db, user.id, slot)
    if current is None:
        if body.base_version is not None:
            return JSONResponse(
                status_code=status.HTTP_409_CONFLICT,
                content={"detail": "Slot does not exist", "current_version": None},
            )
        # Abuse bound, not a strict invariant: uniqueness is per
        # user+slot+version, not per slot, so concurrent creates can both
        # pass this count. Overshoot is bounded by the number of concurrent
        # in-flight creates for distinct slots; same-slot creates still
        # collide via the unique constraint (-> 409). Existing slots are
        # never blocked here.
        slot_count = db.scalar(
            select(func.count(func.distinct(WorkspaceSnapshot.slot))).where(
                WorkspaceSnapshot.user_id == user.id
            )
        )
        if slot_count is not None and slot_count >= _MAX_SLOTS_PER_USER:
            raise HTTPException(status.HTTP_403_FORBIDDEN, "Too many slots")
        version = 1
    else:
        if body.base_version != current.version:
            return JSONResponse(
                status_code=status.HTTP_409_CONFLICT,
                content={
                    "detail": "Version conflict",
                    "current_version": current.version,
                },
            )
        version = current.version + 1
    try:
        db.add(
            WorkspaceSnapshot(user_id=user.id, slot=slot, version=version, payload=data)
        )
        db.execute(
            delete(WorkspaceSnapshot).where(
                WorkspaceSnapshot.user_id == user.id,
                WorkspaceSnapshot.slot == slot,
                WorkspaceSnapshot.version < version - _MAX_SNAPSHOTS_PER_SLOT + 1,
            )
        )
        db.commit()
    except IntegrityError:
        db.rollback()
        current = _latest_snapshot(db, user.id, slot)
        current_version = current.version if current is not None else None
        return JSONResponse(
            status_code=status.HTTP_409_CONFLICT,
            content={
                "detail": "Version conflict",
                "current_version": current_version,
            },
        )
    db.expire_all()
    created = _latest_snapshot(db, user.id, slot)
    if created is None:
        raise HTTPException(status.HTTP_500_INTERNAL_SERVER_ERROR, "Snapshot missing")
    return SnapshotSaveResponse(
        slot=slot,
        version=version,
        payload=json.loads(created.payload),
        created_at=_iso(created.created_at),
    )


@workspace_router.get("/{slot}/history")
def read_snapshot_history(
    slot: str,
    limit: int = _DEFAULT_HISTORY_LIMIT,
    user: User = Depends(get_current_user),
    db: OrmSession = Depends(get_db),
) -> SnapshotHistoryResponse:
    slot = _validate_slot(slot)
    rows = db.execute(
        select(
            WorkspaceSnapshot.version,
            func.length(WorkspaceSnapshot.payload).label("size"),
            WorkspaceSnapshot.created_at,
        )
        .where(
            WorkspaceSnapshot.user_id == user.id,
            WorkspaceSnapshot.slot == slot,
        )
        .order_by(desc(WorkspaceSnapshot.version))
        .limit(min(max(limit, 1), _MAX_HISTORY_LIMIT))
    ).all()
    return SnapshotHistoryResponse(
        slot=slot,
        snapshots=[
            SnapshotHistoryItem(
                version=row.version,
                size=row.size,
                created_at=_iso(row.created_at),
            )
            for row in rows
        ],
    )


@workspace_router.delete("/{slot}", status_code=status.HTTP_204_NO_CONTENT)
def delete_slot_snapshots(
    slot: str,
    user: User = Depends(get_current_user),
    db: OrmSession = Depends(get_db),
) -> None:
    slot = _validate_slot(slot)
    db.execute(
        delete(WorkspaceSnapshot).where(
            WorkspaceSnapshot.user_id == user.id,
            WorkspaceSnapshot.slot == slot,
        )
    )
    db.commit()
