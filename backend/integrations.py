"""Read-only integrations for public news and authorized Douyin statistics."""

from __future__ import annotations

import os
from datetime import UTC, datetime, timedelta
from email.utils import parsedate_to_datetime
from html.parser import HTMLParser
from typing import Annotated, Any
from urllib.parse import urlsplit
from xml.etree import ElementTree

import httpx
from fastapi import APIRouter, HTTPException, Query
from pydantic import AwareDatetime, BaseModel, StringConstraints


router = APIRouter(prefix="/api/integrations", tags=["integrations"])
GOOGLE_RSS = "https://news.google.com/rss/search"
BRAVE_SEARCH = "https://api.search.brave.com/res/v1/web/search"
DOUYIN_VIDEO_DATA = "https://open.douyin.com/video/data/"
MAX_RESPONSE_BYTES = 2_000_000
USER_AGENT = "YouLiaoStudio/1.0"


class PlainText(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.parts: list[str] = []

    def handle_data(self, data: str) -> None:
        self.parts.append(data)


def plain_text(value: Any, limit: int) -> str:
    if not isinstance(value, str):
        return ""
    parser = PlainText()
    parser.feed(value)
    parser.close()
    return " ".join(" ".join(parser.parts).split())[:limit]


def public_url(value: Any) -> str:
    if not isinstance(value, str) or len(value) > 2048:
        return ""
    try:
        url = urlsplit(value)
        if url.scheme in {"http", "https"} and url.hostname and not (url.username or url.password):
            return value
    except ValueError:
        pass
    return ""


def published_time(value: Any) -> datetime | None:
    if not isinstance(value, str) or not value:
        return None
    try:
        published = datetime.fromisoformat(value.replace("Z", "+00:00"))
    except ValueError:
        try:
            published = parsedate_to_datetime(value)
        except (TypeError, ValueError, OverflowError, IndexError):
            return None
    if published is None:
        return None
    return (published if published.tzinfo else published.replace(tzinfo=UTC)).astimezone(UTC)


def response_bytes(client: httpx.Client, method: str, url: str, **kwargs: Any) -> bytes:
    with client.stream(method, url, **kwargs) as response:
        response.raise_for_status()
        data = bytearray()
        for chunk in response.iter_bytes():
            data.extend(chunk)
            if len(data) > MAX_RESPONSE_BYTES:
                raise ValueError("response exceeds configured limit")
        return bytes(data)


def result_row(
    title: Any,
    url: Any,
    date: Any,
    source: Any,
    description: Any,
    provider: str,
    cutoff: datetime,
    now: datetime,
) -> dict[str, str] | None:
    title = plain_text(title, 300)
    url = public_url(url)
    published = published_time(date)
    if not (url and title and published and cutoff <= published <= now):
        return None
    return {
        "title": title,
        "url": url,
        "date": published.date().isoformat(),
        "publishedAt": published.isoformat(),
        "source": plain_text(source, 120) or provider,
        "description": plain_text(description, 550),
        "provider": provider,
    }


def google_results(
    client: httpx.Client, query: str, hours: int, now: datetime
) -> list[dict[str, str] | None]:
    days = max(1, (hours + 23) // 24)
    data = response_bytes(client, "GET", GOOGLE_RSS, params={
        "q": f"{query} when:{days}d", "hl": "zh-CN", "gl": "CN", "ceid": "CN:zh-Hans"
    })
    if b"<!DOCTYPE" in data.upper():
        raise ValueError("unsupported RSS declaration")
    rss = ElementTree.fromstring(data)
    cutoff = now - timedelta(hours=hours)
    return [
        result_row(
            item.findtext("title"), item.findtext("link"), item.findtext("pubDate"),
            item.findtext("source"), item.findtext("description"), "Google News RSS", cutoff, now,
        )
        for item in rss.findall("./channel/item")[:120]
    ]


def brave_results(
    client: httpx.Client, query: str, hours: int, now: datetime, key: str
) -> list[dict[str, str] | None]:
    freshness = "pd" if hours <= 24 else "pw" if hours <= 168 else "pm"
    response = client.get(
        BRAVE_SEARCH,
        headers={"Accept": "application/json", "X-Subscription-Token": key},
        params={"q": query, "freshness": freshness, "count": 20},
    )
    response.raise_for_status()
    body = response.json()
    cutoff = now - timedelta(hours=hours)
    return [
        result_row(
            item.get("title"), item.get("url"), item.get("page_age") or item.get("date"),
            (item.get("profile") or {}).get("long_name"), item.get("description"),
            "Brave Search", cutoff, now,
        )
        for item in body.get("web", {}).get("results", [])
        if isinstance(item, dict)
    ]


def douyin_credentials() -> tuple[str, str]:
    return (
        os.environ.get("YOULIAO_DOUYIN_ACCESS_TOKEN", "").strip(),
        os.environ.get("YOULIAO_DOUYIN_OPEN_ID", "").strip(),
    )


@router.get("/status")
def status() -> dict[str, Any]:
    return {
        "search": {
            "enabled": True,
            "provider": "Brave Search" if os.environ.get("YOULIAO_BRAVE_API_KEY") else "Google News RSS",
        },
        "douyin": {
            "configured": all(douyin_credentials()),
            "provider": "抖音开放平台 · video.data",
        },
    }


@router.get("/search")
def search(
    q: Annotated[str, Query(min_length=1, max_length=160)],
    hours: Annotated[int, Query(ge=1, le=720)] = 168,
    limit: Annotated[int, Query(ge=1, le=12)] = 8,
) -> dict[str, Any]:
    query = " ".join(q.split())
    if not query:
        raise HTTPException(422, "请输入公开检索关键词。")
    key = os.environ.get("YOULIAO_BRAVE_API_KEY", "").strip()
    provider = "Brave Search" if key else "Google News RSS"
    now = datetime.now(UTC)
    try:
        with httpx.Client(timeout=httpx.Timeout(10.0, connect=5.0), headers={"User-Agent": USER_AGENT}) as client:
            try:
                rows = brave_results(client, query, hours, now, key) if key else []
            except (httpx.HTTPError, ValueError, TypeError, AttributeError):
                rows = []
            if not any(rows):
                provider = "Google News RSS"
                rows = google_results(client, query, hours, now)
    except (httpx.HTTPError, ElementTree.ParseError, ValueError):
        raise HTTPException(502, "公开新闻检索暂不可用，可登记公开来源或仅使用本地素材。") from None

    seen: set[tuple[str, str]] = set()
    results = []
    for row in sorted((r for r in rows if r is not None), key=lambda r: r["publishedAt"], reverse=True):
        fingerprint = (row["title"], row["source"])
        if fingerprint not in seen:
            seen.add(fingerprint)
            results.append(row)
            if len(results) == limit:
                break
    return {"provider": provider, "query": query, "hours": hours, "results": results}


class DouyinSnapshotRequest(BaseModel):
    itemId: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=400)]
    publishedAt: AwareDatetime | None = None


def count(data: dict[str, Any], *names: str) -> int | None:
    for name in names:
        value = data.get(name)
        if type(value) is int and value >= 0:
            return value
        if isinstance(value, str) and value.isascii() and value.isdecimal() and len(value) <= 15:
            return int(value)
    return None


@router.post("/douyin/snapshot")
def douyin_snapshot(request: DouyinSnapshotRequest) -> dict[str, Any]:
    token, open_id = douyin_credentials()
    if not (token and open_id):
        raise HTTPException(503, "抖音账号尚未授权。可以先从创作后台手工录入数据。")

    try:
        with httpx.Client(timeout=12.0) as client:
            response = client.post(
                DOUYIN_VIDEO_DATA, params={"open_id": open_id},
                headers={"access-token": token, "User-Agent": USER_AGENT},
                json={"item_ids": [request.itemId]},
            )
            response.raise_for_status()
            payload = response.json()
        data = payload.get("data", {})
        if data.get("error_code") != 0 or payload.get("extra", {}).get("error_code", 0) != 0:
            raise HTTPException(502, "官方接口未返回数据，请检查账号权限、授权有效期和 item_id。")
        match = next(
            (item for item in data.get("list", []) if item.get("item_id") == request.itemId), None
        )
    except (httpx.HTTPError, ValueError, TypeError, AttributeError):
        raise HTTPException(502, "暂时无法读取抖音官方数据。可以继续手工录入。") from None
    if not match:
        raise HTTPException(404, "授权账号下没有找到匹配的公开视频。")

    epoch = count(match, "create_time")
    if epoch == 0:
        raise HTTPException(422, "官方接口将此作品标记为私密或不可读。")
    try:
        published = datetime.fromtimestamp(epoch, UTC) if epoch else request.publishedAt
    except (ValueError, OSError, OverflowError):
        published = request.publishedAt
    now = datetime.now(UTC)
    if published is None or published > now:
        raise HTTPException(422, "暂未获得有效发布时间，请核对平台发布记录。")

    metrics = match.get("statistics") or {}
    if not isinstance(metrics, dict):
        raise HTTPException(502, "抖音返回了无法读取的统计数据。")
    snapshot = {
        "hours": int((now - published).total_seconds() // 3600),
        "asOf": now.date().isoformat(),
        "capturedAt": now.isoformat(),
        "views": count(metrics, "play_count"),
        "saves": count(metrics, "collect_count", "favorite_count"),
        "comments": count(metrics, "comment_count"),
        "inquiries": None,
        "likes": count(metrics, "digg_count"),
        "shares": count(metrics, "share_count", "forward_count"),
        "source": "抖音开放平台",
    }
    if all(snapshot[key] is None for key in ("views", "saves", "comments", "likes", "shares")):
        raise HTTPException(502, "官方接口没有提供可读指标，请稍后重试或手工录入。")
    return {
        "itemId": request.itemId,
        "videoId": match.get("video_id"),
        "title": plain_text(match.get("title"), 300),
        "publishedAt": published.isoformat(),
        "snapshot": snapshot,
    }
