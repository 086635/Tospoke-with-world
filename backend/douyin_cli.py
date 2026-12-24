"""Read-only adapter for the official douyin-open-cli. Never expose raw CLI replies."""
import base64
import json
import os
import shutil
import subprocess
import threading
import time
from datetime import datetime, timezone
from pathlib import Path
from typing import Literal

from fastapi import APIRouter, HTTPException, Response

router = APIRouter(prefix="/api/douyin-cli")
lock = threading.Lock()
ROOT = Path(__file__).resolve().parents[1]


def binary():
    candidates = [os.getenv("YOULIAO_DOUYIN_CLI"), ROOT / "data/douyin-cli/douyin-open-cli.exe",
                  Path(os.getenv("LOCALAPPDATA", str(Path.home()))) / "douyin-open-cli/bin/douyin-open-cli.exe",
                  Path.home() / ".local/bin/douyin-open-cli", shutil.which("douyin-open-cli")]
    return next((str(Path(c).resolve()) for c in candidates if c and Path(c).is_file()), None)


def run_cli(*args):
    exe = binary()
    if not exe:
        raise HTTPException(503, "未安装抖音官方 CLI，请先安装或设置 YOULIAO_DOUYIN_CLI。")
    try:
        proc = subprocess.run([exe, *args], capture_output=True, timeout=35, stdin=subprocess.DEVNULL,
                              creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0))
        result = json.loads(proc.stdout)
    except (OSError, ValueError, subprocess.TimeoutExpired):
        raise HTTPException(502, "CLI 未及时返回有效结果，请检查安装和网络。") from None
    if not isinstance(result, dict) or not result.get("ok") or proc.returncode:
        text = str(result)
        for code, message in {
            "AUTH_DEVICE_UNAVAILABLE": "设备注册失败，请检查网络与官方 CLI 版本。",
            "AUTH_REQUIRED": "需要重新扫码授权。",
            "AUTH_REFRESH_FAILED": "本次自动续期失败，请稍后重试。",
            "EXPIRED": "授权或二维码已过期，请重新扫码。",
            "SCOPE": "授权范围不足，请重新扫码确认权限。",
        }.items():
            if code in text:
                raise HTTPException(409, message)
        raise HTTPException(502, "抖音请求未完成，请检查授权状态和网络后再试。")
    return result.get("data") or {}


@router.get("/status")
def status():
    if not binary():
        return {"installed": False}
    data = run_cli("auth", "status")
    missing = data.get("missing_scopes") or []
    refresh = data.get("token_expired") or data.get("credential_status") == "expired"
    return dict(installed=True, ready=bool(data.get("logged_in") or refresh) and "user.video.list.info" not in missing,
                refresh=bool(refresh), expires=data.get("expires_at"), account=str(data.get("open_id") or "")[-5:])


@router.post("/login/{phase}")
def login(phase: Literal["begin", "complete"], response: Response):
    response.headers["Cache-Control"] = "no-store"
    with lock:
        data = run_cli("auth", "login", "--" + phase)
        if data.get("status") == "success":
            return {"ready": True}
        if data.get("status") != "pending":
            raise HTTPException(409, "授权未完成，请重新发起扫码。")
        result = dict(ready=False, retry=data.get("retry_after_seconds") or 3, expires=data.get("expires_at"))
        if phase == "begin":
            try:
                png = Path(data["qr_image_path"]).read_bytes()
                if not png.startswith(b"\x89PNG\r\n\x1a\n") or len(png) > 1_000_000:
                    raise ValueError()
                result["qr"] = "data:image/png;base64," + base64.b64encode(png).decode()
            except (KeyError, OSError, ValueError, TypeError):
                raise HTTPException(502, "未能读取官方二维码，请重新打开登录窗口。") from None
        return result


def keys(row):
    return {k.lower().replace("_", ""): v for k, v in row.items()} if isinstance(row, dict) else {}


def normalize(data):
    root = keys(data)
    for _ in range(4):
        if isinstance(data, list):
            break
        data = next((root[k] for k in ("videos", "videolist", "awemelist", "items", "itemlist", "list",
                                        "publishlist", "works", "data", "result") if k in root), None)
        if isinstance(data, dict):
            root = keys(data)
    if not isinstance(data, list):
        raise HTTPException(502, "未识别作品列表结构，未覆盖已同步的数据。")
    rows = {}
    for entry in data:
        row = keys(entry)
        for name in ("item", "video", "aweme", "videoinfo", "iteminfo"):
            row.update(keys(row.get(name)))
        item = str(row.get("itemid") or row.get("awemeid") or row.get("videoid") or row.get("id") or "")
        if not item.isdecimal() or len(item) > 32:
            continue
        stats = dict(row)
        for key in ("statistics", "stats", "stat", "videostatistics", "statisticsinfo"):
            stats.update(keys(row.get(key)))

        def count(*names):
            for name in names:
                value = str(stats.get(name, ""))
                if value.isdecimal() and len(value) < 16:
                    return int(value)
            return None

        timestamp = count("createtime", "publishtime", "publishat", "createtimems", "publishtimems")
        if timestamp and timestamp > 10**11:
            timestamp //= 1000
        date = datetime.fromtimestamp(timestamp, timezone.utc).isoformat() if timestamp and 1_000_000_000 < timestamp <= time.time() else None
        rows[item] = dict(itemId=item, title=str(row.get("desc") or row.get("title") or row.get("description")
                                                 or row.get("caption") or f"作品 {item}")[:300],
                          published=date, views=count("playcount", "viewcount", "playnum", "views"),
                          likes=count("diggcount", "likecount", "likes"), saves=count("collectcount", "favoritecount", "saves"),
                          comments=count("commentcount", "comments"), shares=count("sharecount", "shares"))
    if data and not rows:
        raise HTTPException(502, "作品缺少可识别的 ID，未修改已有数据。")
    return list(rows.values()), root.get("cursor") if root.get("hasmore", True) else None


@router.post("/videos")
def videos(days: Literal["7", "30", "90"] = "30", cursor: int = 0):
    now = int(time.time() * 1000)
    lower = now - int(days) * 86400000
    upper = cursor or now
    if not lower < upper <= now:
        raise HTTPException(400, "请重新选择同步日期。")
    with lock:
        data = run_cli("video", "list", "--count", "30", "--min-time", str(lower), "--max-time", str(upper))
        rows, next_page = normalize(data)
        info = status()
    more = int(next_page) if str(next_page).isdigit() and lower < int(next_page) < upper else None
    return {"rows": rows, "days": int(days), "next": more, "account": info["account"],
            "at": datetime.now(timezone.utc).isoformat()}

