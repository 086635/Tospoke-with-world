"""Pull the two upstream skills as exact GitHub commit snapshots."""

import io
import json
import re
import tarfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path, PurePosixPath
from tempfile import TemporaryDirectory
from urllib.request import Request, urlopen


ROOT = Path(__file__).resolve().parents[1]
VENDOR = ROOT / "vendor"
PROJECTS = ("alchaincyf/nuwa-skill", "XBuilderLAB/cheat-on-content")
MAX_ARCHIVE = 80 * 1024 * 1024


def download(url: str, limit: int) -> bytes:
    request = Request(url, headers={"User-Agent": "YouLiaoStudio/1.0"})
    with urlopen(request, timeout=35) as response:
        data = response.read(limit + 1)
    if len(data) > limit:
        raise ValueError(f"GitHub response exceeds size limit: {url}")
    return data


def pull(repo: str) -> dict[str, str]:
    name = repo.split("/")[1]
    destination = VENDOR / name
    provenance = destination / ".upstream.json"
    if provenance.is_file() and (destination / "SKILL.md").is_file():
        saved = json.loads(provenance.read_text(encoding="utf-8"))
        if saved.get("url") == f"https://github.com/{repo}" and re.fullmatch(
            r"[0-9a-f]{40}", saved.get("revision", "")
        ):
            return saved
    if destination.exists():
        raise FileExistsError(f"Refusing to replace an existing checkout: {destination}")

    data = json.loads(download(f"https://api.github.com/repos/{repo}/commits/main", 300_000))
    revision = data["sha"]
    if not re.fullmatch(r"[0-9a-f]{40}", revision):
        raise ValueError(f"Invalid commit for {repo}")
    archive_url = f"https://codeload.github.com/{repo}/tar.gz/{revision}"
    archive = download(archive_url, MAX_ARCHIVE)
    record = {
        "name": name,
        "url": f"https://github.com/{repo}",
        "revision": revision,
        "archive": archive_url,
        "path": f"vendor/{name}",
    }
    with TemporaryDirectory(prefix=f".{name}-", dir=VENDOR) as staging:
        directory = Path(staging).resolve()
        directory.relative_to(VENDOR.resolve())
        checkout = directory / name
        checkout.mkdir()
        base = checkout.resolve()
        with tarfile.open(fileobj=io.BytesIO(archive), mode="r:gz") as source:
            for member in source:
                parts = PurePosixPath(member.name).parts[1:]
                if not parts:
                    continue
                if any(part in (".", "..") or ":" in part or "\\" in part for part in parts):
                    raise ValueError(f"Invalid upstream path: {member.name}")
                target = base.joinpath(*parts).resolve()
                target.relative_to(base)
                if member.isdir():
                    target.mkdir(parents=True, exist_ok=True)
                elif member.isfile():
                    file = source.extractfile(member)
                    if file is not None:
                        target.parent.mkdir(parents=True, exist_ok=True)
                        target.write_bytes(file.read())
        for required in ("SKILL.md", "LICENSE"):
            if not (checkout / required).is_file():
                raise ValueError(f"{repo} is missing {required} at {revision}")
        (checkout / ".upstream.json").write_text(
            json.dumps(record, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
        )
        destination.resolve().relative_to(VENDOR.resolve())
        checkout.rename(destination)
    return record


if __name__ == "__main__":
    VENDOR.mkdir(parents=True, exist_ok=True)
    with ThreadPoolExecutor(max_workers=2) as pool:
        records = list(pool.map(pull, PROJECTS))
    manifest = VENDOR / "sources.json"
    manifest.write_text(json.dumps(records, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    for item in records:
        print(f"{item['name']} {item['revision']} -> {item['path']}")
