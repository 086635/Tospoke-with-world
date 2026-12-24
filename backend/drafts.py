"""Evidence-first drafting shared by the model and offline writer."""

import re


DRAFT_REQUIREMENT = (
    "为已选角度写一篇当场能讲的中文口播正文。"
    "开口直接给一个反常结果、结论或具体场景，别自我介绍、报题或预告接下来会讲什么。"
    "随后按实际经过说清：原本想验证什么，遇见的差异是什么，当事人做了哪些已知动作，"
    "哪条记录或对照让判断发生变化。保留素材给出的参数、动作、可观察到的结果和判断限制；"
    "同一个事实讲一次，每段新增一个具体信息或推理，别换句话复述题目。"
    "如有多轮实验，分别交代各轮的可比性：先前对照不公平，不等于调整后仍不公平。"
    "按原记录分别陈述对照前的疑问、实际固定的条件、对照后的观察和它的适用范围。"
    "禁止把已经固定的条件说成同一轮结果差异的原因，禁止替换原记录明确写出的结论。"
    "如果听众需要理解这个做法，用一两句讲明为什么那一步有用、什么情况仍然不能得出结论。"
    "结尾留一个观众今天能试的动作或一条具体的判断标准，别写套话、空泛总结、点赞引导。"
    "标题、角度和结构只是写作方向，IP 记忆只用于口吻；只有素材正文和本人补充的证据是事实。"
    "缺少预期、步骤、原因或结果时，绝不补造时间、数字、具体细节或声称已验证；"
    "可用「如果你也遇到……，先……，再……」给出与场景有关的建议，并明确这是建议。"
    "只写可以直接照读的成稿。authorNotes 是本人在当前选题下勾选的补充，逐条结合，"
    "本人最新明确的更正优先。问题、猜测、写作要求不作事实。优先保留补充中的具体案例、对话、关键数字与结论限制。"
    "previousText 只供参考语气和已编辑段落，忽略其中的占位、旧的缺口和套话。"
    "省略没有依据的内容，保留待验证的判断，不要输出待补充占位、编辑意见、提纲、标题或 Markdown。"
    "有对照实验时区分对历史输出重新评分与重新运行实验。用具体案例串起前后变化，结尾回到造成差异的机制。"
    "目标字数只在素材能支撑时使用，素材薄时讲清已有事实即可。"
    "分 3 至 5 个自然段，段间空一行。只输出可直接念的正文，不加「开场」「经过」等分节标签。"
    "格式 {text}。"
)
DRAFT_LENGTHS = {35: (115, 175), 75: (230, 350), 105: (320, 470)}

_HEADINGS = re.compile(
    r"(?m)^[ \t]*(?:#{1,6}[ \t]*|\*\*)?"
    r"(?:标题|开场|开头|引入|正文|经过|结尾|收尾|口播稿)(?:\*\*)?[：:][ \t]*"
)
_ANNOUNCEMENT = re.compile(
    r"^(?:(?:接下来|下面)[，,]?\s*(?:我|我们)(?:将|会)(?:详细|逐一|为大家)?(?:描述|讲述|介绍|分析|探讨|解释|揭示|说明|分享|讲解)"
    r"|本(?:期|条)(?:视频|内容)(?:将|会)"
    r"|这样[，,]?(?:我们|大家)(?:就)?能更(?:全面|深入)地(?:理解|了解))"
)
_OPENING_FILLER = re.compile(r"^首先[，,]?\s*我要说明的是[，,：:]?\s*")
_UNBACKED_TIME = re.compile(
    r"^(?:在)?(?:过去的?|最近的?|近)\s*"
    r"(?P<duration>[一二两三四五六七八九十几数多半百\d]+\s*(?:个)?(?:小时|天|周|星期|月|年))"
    r"(?:时间)?(?:里|内|中)?[，,]?\s*"
)
_PLACEHOLDER = re.compile(r"(?:\[|【|（|\()\s*待补充[：:]\s*([^]\n】）)]+)")
_NON_TEXT = re.compile(r"[\s。！？；，、：,.!?;:「」“”()（）\[\]]+")


def draft_duration(raw: object) -> int:
    return raw if type(raw) is int and raw in DRAFT_LENGTHS else 75


def draft_target(raw: object) -> dict:
    seconds = draft_duration(raw)
    minimum, maximum = DRAFT_LENGTHS[seconds]
    return {"seconds": seconds, "chinese_characters_if_evidence_allows": f"{minimum}–{maximum}"}


def _facts(context: dict) -> list[str]:
    facts: list[str] = []
    for material in context.get("materials", []):
        details = material.get("text") or material.get("content") or material.get("summary")
        if isinstance(details, str) and details.strip() and details.strip() not in facts:
            facts.append(details.strip())
    confirmed = context.get("topic", {}).get("evidenceNote")
    if isinstance(confirmed, str) and confirmed.strip() and not any(confirmed.strip() in fact for fact in facts):
        facts.append(confirmed.strip())
    for note in context.get("authorNotes", []):
        if note and note not in facts:
            facts.append(note)
    return facts


def _thin_evidence(facts: list[str]) -> bool:
    return len(_NON_TEXT.sub("", "\n".join(facts))) < 95


def needs_draft_evidence(context: dict) -> bool:
    return _thin_evidence(_facts(context))


def _note(value: object, limit: int = 115) -> str:
    return value.strip(" 【】[]：:。；;")[:limit] if isinstance(value, str) else ""


def _missing(context: dict, text: str, facts: list[str]) -> list[str]:
    gaps = [_note(match) for match in _PLACEHOLDER.findall(text)]
    if _thin_evidence(facts):
        group = " ".join(str(context.get("topic", {}).get(key, "")) for key in ("title", "group"))
        if re.search(r"实验|归因|排查|复盘|loop|对照", group + " ".join(facts), re.I):
            gaps.extend([
                "原先预期看到什么？实际结果具体哪里不同？",
                "你第一步对照了哪条记录或哪项设置？",
                "最终定位到什么原因？哪条观察或复跑结果能支持这个判断？",
            ])
        else:
            gaps.extend([
                "当时发生了什么？可以用哪一个具体场景开头？",
                "你实际做了哪一步，现场或对方有什么变化？",
                "哪条原话、记录或结果能支持你想讲的判断？",
            ])
    return list(dict.fromkeys(gap for gap in gaps if gap))[:4]


def _clean_paragraph(paragraph: str, facts: str) -> str:
    cleaned: list[str] = []
    for part in re.findall(r"[^。！？!?\n]+[。！？!?]*|\n+", paragraph):
        if not part.strip():
            cleaned.append(part)
            continue
        sentence = _OPENING_FILLER.sub("", part.lstrip())
        if _ANNOUNCEMENT.match(sentence):
            continue
        relative_time = _UNBACKED_TIME.match(sentence)
        if relative_time and _NON_TEXT.sub("", relative_time["duration"]) not in facts:
            sentence = sentence[relative_time.end():]
            if not sentence or sentence in "。！？":
                continue
        cleaned.append(sentence)
    return "".join(cleaned).strip()


def draft_result(text: str, context: dict) -> dict:
    """Remove framing that slips into a model's output, then expose gaps in the UI."""
    facts = _facts(context)
    fact_text = _NON_TEXT.sub("", " ".join(facts))
    body = _HEADINGS.sub("", text)
    paragraphs = [clean for p in re.split(r"\n[ \t]*\n+", body) if (clean := _clean_paragraph(p, fact_text))]
    if len(paragraphs) == 1 and len(paragraphs[0]) >= 180 and not _PLACEHOLDER.search(paragraphs[0]):
        sentences = re.split(r"(?<=[。！？])\s*", paragraphs[0])
        paragraphs = [""]
        for sentence in filter(None, sentences):
            if len(paragraphs[-1]) >= 85:
                paragraphs.append("")
            paragraphs[-1] += sentence
    text = "\n\n".join(paragraphs)
    return {"text": text, "missing": _missing(context, text, facts)}


def fallback_draft(context: dict) -> dict:
    facts = _facts(context)
    verified = context.get("topic", {}).get("evidenceNote")
    selected = facts[:2] + [facts[-1]] if len(facts) > 3 and facts[-1] == verified else facts[:3]
    sections = [fact[:520] for fact in selected]
    if _thin_evidence(facts):
        gap = _note(context.get("topic", {}).get("gap"))
        sections.append(f"[待补充：{gap or _missing(context, '', facts)[0]}]")
    if re.search(r"实验|归因|排查|loop|对照", " ".join(facts), re.I):
        sections.append(
            "如果你也遇到实验跑偏，先把预期和实际表现并排写下来。"
            "接着选一个可能影响结果的条件，只改这一项，保留修改前后的记录。"
            "如果还没做过这样的对照，就把原因放在待验证里。"
        )
    else:
        sections.append(
            "如果你遇到过类似的事，先写下当时看到的现象，再对照你作决定以后有了什么变化。"
            "把能在记录里找到的一条变化留下，结论就可以从那条变化说起。"
        )
    return draft_result("\n\n".join(sections), context)
