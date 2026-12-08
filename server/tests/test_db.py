import datetime as dt
import uuid

import pytest
from sqlalchemy import insert, text
from sqlalchemy.exc import IntegrityError

from server.db import make_engine
from server.models import Base, SessionToken
from server.settings import Settings


def test_sqlite_pragmas_enabled(tmp_path):
    engine = make_engine(Settings(database_url=f"sqlite:///{tmp_path / 'pragmas.db'}"))
    with engine.connect() as connection:
        assert connection.execute(text("PRAGMA foreign_keys")).scalar() == 1
        assert connection.execute(text("PRAGMA journal_mode")).scalar() == "wal"


def test_foreign_keys_enforced(tmp_path):
    engine = make_engine(Settings(database_url=f"sqlite:///{tmp_path / 'fk.db'}"))
    Base.metadata.create_all(engine)
    with engine.begin() as connection, pytest.raises(IntegrityError):
        connection.execute(
            insert(SessionToken).values(
                token_hash="orphan",
                user_id=uuid.uuid4(),
                expires_at=dt.datetime.now(dt.UTC),
            )
        )
