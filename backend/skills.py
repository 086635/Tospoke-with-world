"""Read-only, revision-pinned adapters for the upstream creation skills."""

from dataclasses import dataclass
from functools import lru_cache
import json
from pathlib import Path
import re


VENDOR = Path(__file__).resolve().parents[1] / "vendor"
SKILL_NAMES = {"nuwa-skill": "女娲 Skill", "cheat-on-content": "Cheat on Content"}


@dataclass(frozen=True)
class Section:
    repo: str
    file: str
    heading: str
    budget: int | None = 480


NUWA_PROFILE = Section("nuwa-skill", "SKILL.md", "3 · 提炼", 900)
NUWA_MODELS = Section("nuwa-skill", "references/extraction-framework.md", "3 · 心智模型的三重验证", None)
NUWA_CASE = Section("nuwa-skill", "references/extraction-framework.md", "5 · 案例卡", None)
NUWA_CONFLICT = Section("nuwa-skill", "references/extraction-framework.md", "8 · 矛盾处理", None)
NUWA_MOVES = Section("nuwa-skill", "references/extraction-framework.md", "2 · 招式提取")
NUWA_VOICE = Section("nuwa-skill", "references/extraction-framework.md", "7 · 声音")
NUWA_MISSING = Section("nuwa-skill", "references/extraction-framework.md", "10 · 信息不足时")
NUWA_BOUNDARY = Section("nuwa-skill", "references/extraction-framework.md", "9 · 边界与申报")
CHEAT_SEED = Section("cheat-on-content", "skills/cheat-seed/SKILL.md", "Phase 2A: Mode A 深挖", None)
CHEAT_BATCH = Section("cheat-on-content", "skills/cheat-seed/SKILL.md", "Phase 2D: Batch Mode", None)
CHEAT_RANK = Section("cheat-on-content", "skills/cheat-recommend/SKILL.md", "Phase 3: 排序", None)
CHEAT_PARAGRAPH = Section("cheat-on-content", "skills/cheat-seed/SKILL.md", "正文必须是段落版", 640)
CHEAT_RETRO = Section("cheat-on-content", "skills/cheat-retro/SKILL.md", "Phase 3: 验证/推翻", 610)
CHEAT_BUMP = Section("cheat-on-content", "shared-references/bump-validation-protocol.md", "何时**禁止**提议升级", 650)

ACTION_SECTIONS = {
    "discuss": (),
    "portrait": (NUWA_PROFILE, NUWA_MOVES, NUWA_MODELS, NUWA_CASE, NUWA_CONFLICT, NUWA_MISSING, NUWA_BOUNDARY),
    "voice_test": (NUWA_VOICE, NUWA_BOUNDARY),
    "interview": (NUWA_MOVES, NUWA_VOICE, NUWA_CONFLICT, NUWA_MISSING),
    "extract": (NUWA_PROFILE, NUWA_MOVES, NUWA_MODELS, NUWA_CASE, NUWA_VOICE, NUWA_CONFLICT, NUWA_BOUNDARY),
    "topics": (Section("cheat-on-content", CHEAT_SEED.file, "Phase 0: 前置检查", None), CHEAT_SEED, CHEAT_BATCH),
    "topic_review": (Section("cheat-on-content", CHEAT_RANK.file, "Phase 2: 过滤", None), CHEAT_RANK,
                     Section("cheat-on-content", "templates/rubric_notes.template.md", "当前评分维度", None)),
    "rewrite_topic": (CHEAT_SEED, CHEAT_RANK),
    "draft": (NUWA_VOICE, NUWA_BOUNDARY, CHEAT_PARAGRAPH),
    "rewrite_paragraph": (NUWA_VOICE, CHEAT_PARAGRAPH),
    "evolve": (CHEAT_RETRO, CHEAT_BUMP),
}


@lru_cache(maxsize=1)
def _manifest() -> dict:
    records = json.loads((VENDOR / "sources.json").read_text(encoding="utf-8-sig"))
    manifest = {record["name"]: record for record in records}
    for name in SKILL_NAMES:
        if not re.fullmatch(r"[0-9a-f]{40}", manifest.get(name, {}).get("revision", "")):
            raise ValueError(f"Missing pinned revision for {name}")
        if not (VENDOR / name / "LICENSE").is_file():
            raise ValueError(f"Missing source license for {name}")
    return manifest


@lru_cache(maxsize=24)
def _excerpt(section: Section) -> str:
    repo = (VENDOR / section.repo).resolve()
    source = (repo / section.file).resolve()
    if not source.is_relative_to(repo):
        raise ValueError(f"Invalid source path: {section.file}")
    content = source.read_text(encoding="utf-8-sig")
    headings = list(re.finditer(r"^(#{1,6}) ([^\n]+)", content, flags=re.MULTILINE))
    for index, heading in enumerate(headings):
        if section.heading in heading.group(2):
            level = len(heading.group(1))
            end = next((item.start() for item in headings[index + 1:] if len(item.group(1)) <= level), len(content))
            block = content[heading.end():end].strip()
            if section.budget is not None:
                block = re.sub(r"^```[^\n]*\n.*?^```[^\n]*", "", block, flags=re.MULTILINE | re.DOTALL)
            excerpt = block[:section.budget].strip()
            if excerpt:
                return f"{section.file} § {heading.group(2).strip()}\n{excerpt}"
    raise ValueError(f"Missing skill section: {section.repo}/{section.file} § {section.heading}")


def _test_sections(skill: dict) -> tuple[Section, ...]:
    known = {"提炼": "extract", "选题": "topics", "口播": "draft", "复盘": "evolve"}
    kind = skill.get("type")
    return ACTION_SECTIONS[known.get(kind, "draft") if isinstance(kind, str) else "draft"]


def select_sources(action: str, skill: dict | None = None) -> tuple[list[dict], str]:
    """Return provenance and prompt excerpts without importing executable vendor code."""
    sections = _test_sections(skill or {}) if action == "test_skill" else ACTION_SECTIONS[action]
    manifest = _manifest()
    sources = []
    for name in dict.fromkeys(item.repo for item in sections):
        source = manifest[name]
        sources.append({
            "id": name,
            "name": SKILL_NAMES[name],
            "revision": source["revision"],
            "url": source.get("url"),
            "files": list(dict.fromkeys(item.file for item in sections if item.repo == name)),
        })
    notes = "\n\n".join(_excerpt(section) for section in sections)
    return sources, notes


def source_inventory() -> list[dict]:
    """Expose the exact files used by the application, grouped by upstream skill."""
    manifest = _manifest()
    inventory = []
    for name, title in SKILL_NAMES.items():
        sections = tuple(dict.fromkeys(
            section for group in ACTION_SECTIONS.values() for section in group if section.repo == name
        ))
        for section in sections:
            _excerpt(section)
        inventory.append({
            "id": name,
            "name": title,
            "revision": manifest[name]["revision"],
            "url": manifest[name].get("url"),
            "files": list(dict.fromkeys(section.file for section in sections)),
        })
    return inventory
