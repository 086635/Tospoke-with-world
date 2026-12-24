import json
import sqlite3
from contextlib import closing, contextmanager
from dataclasses import dataclass
from pathlib import Path
from typing import Iterator
from uuid import uuid4

from .schemas import MaterialInput, State


MAX_STATE_BYTES = 12 * 1024 * 1024
SCHEMA_VERSION = 1


class RevisionConflict(Exception):
    def __init__(self, revision: int) -> None:
        self.revision = revision


class InvalidState(ValueError):
    pass


class StateTooLarge(InvalidState):
    pass


@dataclass(frozen=True)
class StateRecord:
    state: State | None
    revision: int


def encode_state(state: State) -> str:
    try:
        document = json.dumps(state, ensure_ascii=False, allow_nan=False, separators=(",", ":"))
        size = len(document.encode("utf-8"))
    except (ValueError, TypeError, RecursionError) as exc:
        raise InvalidState("工作台状态必须是有效的 UTF-8 JSON") from exc
    if size > MAX_STATE_BYTES:
        raise StateTooLarge("工作台状态不能超过 12 MiB")
    return document


class Store:
    def __init__(self, path: Path) -> None:
        self.path = path

    def _connect(self) -> sqlite3.Connection:
        return sqlite3.connect(self.path, timeout=8)

    def initialize(self) -> None:
        self.path.parent.mkdir(parents=True, exist_ok=True)
        with closing(self._connect()) as connection:
            connection.execute("PRAGMA journal_mode = WAL").fetchone()
            with self._transaction(connection):
                version = connection.execute("PRAGMA user_version").fetchone()[0]
                if version > SCHEMA_VERSION:
                    raise RuntimeError(f"数据库版本 {version} 高于应用支持的版本 {SCHEMA_VERSION}")
                if version < 1:
                    connection.execute(
                        """
                        CREATE TABLE IF NOT EXISTS workbench (
                            id INTEGER PRIMARY KEY CHECK (id = 1),
                            revision INTEGER NOT NULL CHECK (revision > 0),
                            document TEXT NOT NULL
                        )
                        """
                    )
                    connection.execute("PRAGMA user_version = 1")

    @staticmethod
    @contextmanager
    def _transaction(connection: sqlite3.Connection) -> Iterator[None]:
        with connection:
            connection.execute("BEGIN IMMEDIATE")
            yield

    @staticmethod
    def _read(connection: sqlite3.Connection) -> StateRecord:
        row = connection.execute("SELECT document, revision FROM workbench WHERE id = 1").fetchone()
        return StateRecord(json.loads(row[0]), row[1]) if row else StateRecord(None, 0)

    @staticmethod
    def _write(connection: sqlite3.Connection, revision: int, document: str) -> None:
        connection.execute(
            """
            INSERT INTO workbench(id, revision, document) VALUES (1, ?, ?)
            ON CONFLICT(id) DO UPDATE SET revision = excluded.revision, document = excluded.document
            """,
            (revision, document),
        )

    def read(self) -> StateRecord:
        with closing(self._connect()) as connection:
            return self._read(connection)

    def replace(self, state: State, expected_revision: int) -> StateRecord:
        document = encode_state(state)
        with closing(self._connect()) as connection, self._transaction(connection):
            current = self._read(connection)
            if current.revision != expected_revision:
                raise RevisionConflict(current.revision)
            if current.state is not None and encode_state(current.state) == document:
                return current
            revision = current.revision + 1
            self._write(connection, revision, document)
            return StateRecord(state, revision)

    def import_materials(self, rows: list[MaterialInput]) -> tuple[StateRecord, list[State]]:
        with closing(self._connect()) as connection, self._transaction(connection):
            current = self._read(connection)
            state = current.state if current.state is not None else {}
            materials = state.get("materials", [])
            if not isinstance(materials, list):
                raise InvalidState("工作台素材列表格式无效")

            known_pairs = {
                (row.get("source"), row.get("externalId"))
                for row in materials
                if isinstance(row, dict)
                and isinstance(row.get("source"), str)
                and isinstance(row.get("externalId"), str)
            }
            imported = []
            for row in rows:
                pair = (row.source, row.externalId)
                if pair in known_pairs:
                    continue
                known_pairs.add(pair)
                imported.append({"id": uuid4().hex, "status": "active", **row.model_dump()})

            if not imported:
                return current, []
            state["materials"] = [*imported, *materials]
            revision = current.revision + 1
            self._write(connection, revision, encode_state(state))
            return StateRecord(state, revision), imported
