import math
import os
import sqlite3
from contextlib import asynccontextmanager
from pathlib import Path
from statistics import median
from typing import Annotated
from urllib.parse import urlsplit

from fastapi import APIRouter, FastAPI, HTTPException, Query, Request
from fastapi.responses import FileResponse, JSONResponse, PlainTextResponse
from fastapi.staticfiles import StaticFiles
from starlette.middleware.trustedhost import TrustedHostMiddleware

from .schemas import (
    Dataset,
    ImportRows,
    MaterialBatch,
    MaterialImportResult,
    MaterialInput,
    Metric,
    ReviewGroup,
    ReviewReport,
    ReviewSample,
    StateEnvelope,
    StateUpdate,
)
from .storage import MAX_STATE_BYTES, InvalidState, RevisionConflict, StateRecord, StateTooLarge, Store


ROOT = Path(__file__).resolve().parents[1]
MAX_REQUEST_BYTES = MAX_STATE_BYTES * 2
api = APIRouter(prefix="/api")


def envelope(record: StateRecord) -> StateEnvelope:
    return StateEnvelope(state=record.state, revision=record.revision)


def records(value: object) -> list[dict]:
    return [record for record in value if isinstance(record, dict)] if isinstance(value, list) else []


def metric_number(value: object) -> float | None:
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        return None
    try:
        number = float(value)
    except OverflowError:
        return None
    return number if math.isfinite(number) and number >= 0 else None


def snapshot_at(work: dict, hours: int, dataset: Dataset) -> dict | None:
    snapshots = []
    for snapshot in records(work.get("snapshots")):
        source = snapshot.get("source")
        observed = metric_number(snapshot.get("hours"))
        if not isinstance(source, str) or not source or observed is None:
            continue
        if ("演示" in source) != (dataset == "演示数据") or abs(observed - hours) > 6:
            continue
        snapshots.append((abs(observed - hours), str(snapshot.get("asOf") or ""), snapshot))
    if not snapshots:
        return None
    snapshots.sort(key=lambda item: item[1], reverse=True)
    snapshots.sort(key=lambda item: item[0])
    return snapshots[0][2]


def score_metric(snapshot: dict, metric: Metric) -> float | None:
    views = metric_number(snapshot.get("views"))
    if metric == "播放":
        return views
    if metric == "有效咨询":
        return metric_number(snapshot.get("inquiries"))
    count = metric_number(snapshot.get("saves" if metric == "收藏率" else "comments"))
    if not views or count is None:
        return None
    return metric_number(count / views * 100)


def aggregate(record: StateRecord, workspace_id: str, hours: int, metric: Metric, dataset: Dataset) -> ReviewReport:
    state = record.state or {}
    workspace = next((w for w in records(state.get("workspaces")) if w.get("id") == workspace_id), {})
    groups: dict[str, list[ReviewSample]] = {}
    skipped = dict.fromkeys(("archived", "paid", "channel", "window", "metric", "pending"), 0)
    for work in records(state.get("works")):
        if work.get("workspace") != workspace_id:
            continue
        if work.get("archived"):
            skipped["archived"] += 1
            continue
        if work.get("paid"):
            skipped["paid"] += 1
            continue
        if work.get("channel") and work["channel"] != workspace.get("channel"):
            skipped["channel"] += 1
            continue
        if work.get("status") == "待发布":
            skipped["pending"] += 1
            continue
        snapshot = snapshot_at(work, hours, dataset)
        if snapshot is None:
            skipped["window"] += 1
            continue
        value = score_metric(snapshot, metric)
        if value is None:
            skipped["metric"] += 1
            continue
        name = str(work.get("group") or "待归类")
        sample = ReviewSample(w=work, val=value, source=snapshot["source"], snap=snapshot)
        groups.setdefault(name, []).append(sample)

    rows = [
        ReviewGroup(group=group, list=samples, median=median(sample.val for sample in samples))
        for group, samples in groups.items()
    ]
    rows.sort(key=lambda row: row.median, reverse=True)
    return ReviewReport(
        rows=rows,
        skipped=skipped,
        included=sum(len(row.list) for row in rows),
        excluded=sum(skipped.values()),
        revision=record.revision,
        workspaceId=workspace_id,
        hours=hours,
        metric=metric,
        dataset=dataset,
    )


@api.get("/health")
def health(request: Request):
    record = request.app.state.store.read()
    return {
        "status": "ok",
        "app": "you-liao",
        "revision": record.revision,
        "database": "sqlite",
        "frontend": (request.app.state.dist / "index.html").is_file(),
    }


@api.get("/state", response_model=StateEnvelope)
def read_state(request: Request):
    return envelope(request.app.state.store.read())


@api.put("/state", response_model=StateEnvelope)
def update_state(payload: StateUpdate, request: Request):
    return envelope(request.app.state.store.replace(payload.state, payload.revision))


@api.post("/materials/import", response_model=MaterialImportResult)
def import_materials(payload: MaterialInput | ImportRows | MaterialBatch, request: Request):
    if isinstance(payload, MaterialBatch):
        rows = payload.items
    elif isinstance(payload, MaterialInput):
        rows = [payload]
    else:
        rows = payload
    record, imported = request.app.state.store.import_materials(rows)
    return MaterialImportResult(
        state=record.state,
        revision=record.revision,
        added=len(imported),
        skipped=len(rows) - len(imported),
        imported=imported,
    )


@api.get("/analytics", response_model=ReviewReport)
def analytics(
    request: Request,
    workspace_id: Annotated[str, Query(alias="workspaceId", min_length=1, max_length=240)],
    hours: Annotated[int, Query(ge=0, le=168)] = 72,
    metric: Metric = "收藏率",
    dataset: Dataset = "演示数据",
):
    return aggregate(request.app.state.store.read(), workspace_id, hours, metric, dataset)


class BoundedRequest:
    """Check browser write origins and reject oversized requests."""

    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):
        if scope["type"] != "http" or scope["method"] not in ("PUT", "POST", "PATCH"):
            await self.app(scope, receive, send)
            return
        headers = dict(scope.get("headers", []))
        length = headers.get(b"content-length", b"")
        if length.isdigit() and (len(length) > 9 or int(length) > MAX_REQUEST_BYTES):
            response = JSONResponse({"detail": "请求内容过大"}, status_code=413)
            await response(scope, receive, send)
            return
        origin = headers.get(b"origin")
        if origin is not None:
            try:
                origin_url = urlsplit(origin)
                same_origin = (
                    origin_url.scheme == scope["scheme"].encode()
                    and origin_url.netloc.lower() == headers.get(b"host", b"").lower()
                    and not (origin_url.path or origin_url.query or origin_url.fragment)
                )
            except ValueError:
                same_origin = False
            if not same_origin:
                response = JSONResponse({"detail": "写入操作需要从同源工作台发起"}, status_code=403)
                await response(scope, receive, send)
                return
        received_bytes = 0

        async def bounded_receive():
            nonlocal received_bytes
            message = await receive()
            received_bytes += len(message.get("body", b""))
            if received_bytes > MAX_REQUEST_BYTES:
                raise HTTPException(status_code=413, detail="请求内容过大")
            return message

        await self.app(scope, bounded_receive, send)


def create_app(db_path: Path | None = None, dist_path: Path | None = None) -> FastAPI:
    from .ai import router as ai_router
    from .douyin_cli import router as cli_router
    from .steward import router as steward_router
    from .integrations import router as integrations_router

    default_db = ROOT / "data" / "you-liao.db"
    store = Store(db_path if db_path is not None else Path(os.environ.get("YOULIAO_DB") or default_db))
    dist = dist_path if dist_path is not None else ROOT / "dist"

    @asynccontextmanager
    async def lifespan(_app: FastAPI):
        store.initialize()
        yield

    app = FastAPI(title="有料 · 个人内容工作台", version="1.0.0", lifespan=lifespan)
    app.state.store = store
    app.state.dist = dist
    app.add_middleware(BoundedRequest)
    app.add_middleware(TrustedHostMiddleware, allowed_hosts=["127.0.0.1", "localhost", "testserver"], www_redirect=False)
    app.include_router(api)
    app.include_router(ai_router)
    app.include_router(cli_router)
    app.include_router(steward_router)
    app.include_router(integrations_router)

    @app.exception_handler(RevisionConflict)
    async def revision_conflict(_request: Request, exc: RevisionConflict):
        return JSONResponse({"detail": {"code": "revision_conflict", "revision": exc.revision}}, status_code=409)

    @app.exception_handler(StateTooLarge)
    @app.exception_handler(InvalidState)
    async def invalid_state(_request: Request, exc: InvalidState):
        return JSONResponse({"detail": str(exc)}, status_code=413 if isinstance(exc, StateTooLarge) else 422)

    @app.exception_handler(sqlite3.OperationalError)
    async def database_error(_request: Request, exc: sqlite3.OperationalError):
        if "locked" in str(exc).lower() or "busy" in str(exc).lower():
            return JSONResponse({"detail": "数据库正在写入，请重试"}, status_code=503, headers={"Retry-After": "1"})
        return JSONResponse({"detail": "工作台数据库暂时不可用"}, status_code=500)

    @app.get("/", include_in_schema=False)
    def main_page():
        index = dist / "index.html"
        if not index.is_file():
            return PlainTextResponse("前端尚未构建。请在项目目录执行 npm run build，再启动工作台。", status_code=503)
        return FileResponse(index, headers={"Cache-Control": "no-cache"})

    app.mount("/assets", StaticFiles(directory=dist / "assets", check_dir=False), name="assets")
    return app


app = create_app()
