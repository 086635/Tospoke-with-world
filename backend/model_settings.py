"""Per-workbench provider choice, isolated from exported workspace JSON."""
import ctypes as c
import os
import sqlite3
from contextlib import closing
from urllib.parse import urlsplit
from fastapi import HTTPException


def protect(value: bytes, decrypt=False) -> bytes:
    if not value or os.name != "nt":
        return value

    class Blob(c.Structure):
        _fields_ = [("size", c.c_uint32), ("data", c.c_void_p)]

    buffer = c.create_string_buffer(value)
    source, target = Blob(len(value), c.addressof(buffer)), Blob()
    fn = c.windll.crypt32.CryptUnprotectData if decrypt else c.windll.crypt32.CryptProtectData
    if not fn(c.byref(source), None, None, None, None, 1, c.byref(target)):
        raise ValueError("无法访问本机密钥，请重新填写 API Key")
    try:
        return c.string_at(target.data, target.size)
    finally:
        c.windll.kernel32.LocalFree(c.c_void_p(target.data))


def config(path, update=None):
    with closing(sqlite3.connect(path, timeout=8)) as db, db:
        db.execute("""CREATE TABLE IF NOT EXISTS model_settings
            (id INTEGER PRIMARY KEY, provider TEXT, url TEXT, model TEXT, secret BLOB, local_model TEXT)""")
        if update:
            db.execute("""INSERT OR REPLACE INTO model_settings VALUES
                (1,:provider,:url,:model,:secret,:local_model)""", update)
        db.row_factory = sqlite3.Row
        return dict(db.execute("SELECT * FROM model_settings WHERE id=1").fetchone() or {})


def normalize_url(raw):
    url = raw.strip().rstrip("/").removesuffix("/chat/completions").rstrip("/")
    try:
        parts = urlsplit(url)
        local = parts.hostname in {"localhost", "127.0.0.1", "::1"}
        if (not parts.hostname or parts.username is not None or parts.query or parts.fragment
                or parts.port == 0 or "\\" in url or any(ch.isspace() for ch in url)
                or parts.scheme not in ({"http", "https"} if local else {"https"})):
            raise ValueError()
    except ValueError:
        raise HTTPException(400, "请填写不含凭据和查询参数的 HTTPS 地址，本机服务可用 HTTP") from None
    return url
