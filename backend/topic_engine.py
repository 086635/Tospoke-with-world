"""Topic discovery and an independent editorial pass with no account history."""
from difflib import SequenceMatcher
import re
from typing import Annotated
from pydantic import BaseModel, Field

DIMENSIONS = ("情感共鸣", "社会共振", "开场吸引力", "可引用性", "故事性", "受众广度", "反讽深度")

STRATEGY = """你是负责策划深度观点视频的主编。作者的素材只是一个切入口。你要给从来没听过这件事的人提出本身就有吸引力的大问题。
沿着因果关系向上追问两层，寻找素材背后行业和社会正在争论的事。提炼领域的主流承诺与实际代价、普遍焦虑、旧能力贬值与新能力、设计哲学、两难决策、未来趋势、常识中的悖论。结合行业概念和目标受众的日常切身利益。
内部发散至少15种立场再挑约8个最不同的。至少一半让圈外人也能产生强烈代入，部分要专业到能引发同行反驳。每个问题值得单独做一期。用领域里的大众概念做主语。放大问题尺度，绝不放大事实。
标题脱离素材独立可读，不能改写素材句子。避免在标题中复述原文动作、局部名词和操作对象，避免指代不明和空洞悬念。可以用直白的挑衅性问句、争论或有明确态度的主张，避免统一句式。
尊重 direction 指定的选题范围，参考账号特质、工作区与已登记的热点。已发与上批选题用于避重。
只返回 {"ideas":[{"headline":"值得争论的具体标题","tension":"两种立场及观众利益冲突","bridge":"作者的哪一瞬间能引出这个大问题"}]}。"""


class Idea(BaseModel):
    headline: str = Field(min_length=4, max_length=100)
    tension: str
    bridge: str


class Ideas(BaseModel):
    ideas: list[Idea] = Field(min_length=1, max_length=16)


DISCOVER = """你是负责把主编选题落到具体口播的编辑。以 ideas 中每个 headline 为标题，保留原题的尺度与核心概念，每题只展开一份选题简报。禁止把标题缩窄为素材细节。无法从原文自然展开的角度可以放弃。
严格区分原文和编辑推论。按原文保留动作的主体和先后顺序。ideas 中的 bridge、tension 都是策划猜想，不能作为已发生的事实。
优先满足 direction 的创作要求。结合工作区和已发布 memories 找到作者能讲的独特切口；历史 published、previous 仅用于避重，rule 只是待检验偏好。
热点限 hotSources，无关不强行联想。假设、反例和未测结果必须用疑问或条件句。禁止虚构效果、耗时、数据、身份及亲历。开场白用直接面向观众的提问，不得补写第一人称经历；结构里的已知事实只用原话，未测结果明确写为假设。
返回 {"topics":[{"title":"30字内能独立打动观众的标题","group":"自由命名议题","hook":"可直接念的开场白","angle":"一个有分歧的具体主张或待检验假设","reason":"谁会因何种利害关系停下或转发","promise":"听完能做的具体决定","gap":"最能改变判断的一个追问","beats":"现场→冲突→验证路径","materialIds":["素材原始id"],"quote":"逐字摘录最相关的一小段原话","memoryId":"有直接关联的记忆id或空串","hotUrl":"已有来源URL或空串"}]}。每项用短句。"""

REVIEW = """独立审稿。只看本轮匿名候选与原文。按上游七维等权评价选题潜力，依次为情感共鸣、社会共振、开场吸引力、可引用性、故事性、受众广度、反讽深度。0为没有，3为明确，5为突出。不要预言流量。
以 materials 完整原文核对动作主体和先后，主客颠倒或将假设写成亲历也必须 unsupported=true。严格逐一核查标题、开场、结构和主张是否把推测写成既成事实，虚构结果或身份则 unsupported=true；合理设问、观点推论可以保留。
核心论点和观众决策实质相同就只留更具体的一个，其他 duplicateOf 指向保留项的编号。共享同一素材不构成重复。
返回 {"reviews":[{"id":1,"scores":[0,0,0,0,0,0,0],"duplicateOf":0,"unsupported":false,"note":"一句具体的编辑判断，指出亮点或风险","test":"可观察的观众反应假设"}]}，每个编号恰好一次，独立选题 duplicateOf=0。"""


class Review(BaseModel):
    id: int
    scores: list[Annotated[int, Field(ge=0, le=5)]] = Field(min_length=7, max_length=7)
    duplicateOf: int = 0
    unsupported: bool
    note: str = Field(min_length=1, max_length=300)
    test: str = Field(min_length=1, max_length=300)


class Reviews(BaseModel):
    reviews: list[Review]


def normalized(text):
    return re.sub(r"\W", "", text).casefold()


def has_invented_quantity(row, source):
    # Reject specific durations and quantities missing from the cited materials.
    units = r"(?:个?小时|分钟|秒钟?|天|周|个月|年|倍|轮|条|次|%|％|元|个?下午|个?上午|个?晚上)"
    pattern = r"(?:[0-9]+(?:[.][0-9]+)?|[一二三四五六七八九十百千万半几]+整?)" + units
    return any(q not in source and q not in {"一次","一天","一条"}
               for field in ("title","hook","beats","angle")
               for q in re.findall(pattern, row.get(field,"")))


def discover(rows, context, review):
    avoid = [normalized(t) for t in context["published"] + context["previous"]]
    candidates = []
    for row in rows:
        source = " ".join(str(m.get("text") or m.get("content") or m.get("summary") or "")
                          for m in context["materials"] if m.get("id") in row["materialIds"])
        if has_invented_quantity(row,source) or re.search(r"[一二三四五六七八九十0-9]+个字",row["title"]):
            continue
        title = normalized(row["title"])
        if not title or any(SequenceMatcher(None, title, prior).ratio() >= .9 for prior in avoid):
            continue
        avoid.append(title)
        candidates.append(row)
    if not candidates:
        raise ValueError("候选均重复或含原文未提供的数量信息，请换个提问方向。")
    report = dict(generated=len(rows), memories=len(context["memories"]), published=len(context["published"]),
                  direction=context["direction"], reviewed=False)
    blind = [{**{key: row.get(key,"") for key in ("title","angle","hook","beats","promise","quote","hotRef","materialIds")}, "id":i}
             for i,row in enumerate(candidates, 1)]
    if len(blind)>1:
        reviews = review({"items":blind, "materials":[
            {"id":m["id"],"text":m.get("text") or m.get("content") or m.get("summary")}
            for m in context["materials"] if m.get("id")
        ]})
        by_id = {r["id"]:r for r in reviews}
        if len(reviews)==len(blind) and set(by_id)==set(range(1,len(blind)+1)):
            report["reviewed"]=True
            pool=[]
            for i,row in enumerate(candidates,1):
                r=by_id[i]
                target=by_id.get(r["duplicateOf"])
                if r["unsupported"] or (target and target is not r and not target["unsupported"] and not target["duplicateOf"]):
                    continue
                row.update(scores=dict(zip(DIMENSIONS,r["scores"])),editor=r["note"],experiment=r["test"])
                pool.append(row)
            if not pool:
                raise ValueError("审稿发现候选存在未经证实的断言，请补充原文后再试。")
            candidates=sorted(pool,key=lambda row:sum(row["scores"].values()),reverse=True)
            top=candidates[0]
            top["pick"]="优先讲"
            alternative=next((item for item in candidates[1:] if item["group"]!=top["group"]),None)
            if alternative:
                alternative["pick"]="试新方向"
                candidates.remove(alternative)
                candidates.insert(1,alternative)
        else:
            report["warning"]="评审未完整返回，按生成顺序展示，未打分。"
    report["retained"]=len(candidates)
    return {"topics":candidates,"discovery":report}
