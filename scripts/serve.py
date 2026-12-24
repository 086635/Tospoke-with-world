"""Start the local studio on a loopback address."""

import argparse
import os
from pathlib import Path

import uvicorn
from dotenv import load_dotenv


ROOT = Path(__file__).resolve().parents[1]


def main() -> None:
    load_dotenv(ROOT / ".env")
    parser = argparse.ArgumentParser(description="有料 · 个人内容工作台")
    parser.add_argument("--port", type=int, default=int(os.environ.get("YOULIAO_PORT", "8765")))
    options = parser.parse_args()
    uvicorn.run("backend.main:app", host="127.0.0.1", port=options.port, access_log=False)


if __name__ == "__main__":
    main()
