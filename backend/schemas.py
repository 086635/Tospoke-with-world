from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, JsonValue, StringConstraints, field_validator


State = dict[str, JsonValue]
Metric = Literal["收藏率", "评论率", "有效咨询", "播放"]
Dataset = Literal["演示数据", "实际录入"]


class StateEnvelope(BaseModel):
    state: State | None
    revision: int


class StateUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    state: State
    revision: int = Field(ge=0, strict=True)


Identifier = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=240)]
Title = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=600)]


class MaterialInput(BaseModel):
    model_config = ConfigDict(extra="forbid")

    source: Identifier
    externalId: Identifier
    title: Title
    text: str = Field(min_length=1, max_length=200_000)
    usage: Literal["创作", "提炼", "双用"] = "创作"
    labels: str = Field(default="", max_length=2_000)

    @field_validator("text")
    @classmethod
    def nonempty_text(cls, value: str) -> str:
        if not value.strip():
            raise ValueError("素材正文不能为空")
        return value


ImportRows = Annotated[list[MaterialInput], Field(min_length=1, max_length=100)]


class MaterialBatch(BaseModel):
    model_config = ConfigDict(extra="forbid")

    items: ImportRows


class MaterialImportResult(StateEnvelope):
    added: int
    skipped: int
    imported: list[State]


class ReviewSample(BaseModel):
    w: State
    val: float
    source: str
    snap: State


class ReviewGroup(BaseModel):
    group: str
    list: list[ReviewSample]
    median: float


class ReviewReport(BaseModel):
    rows: list[ReviewGroup]
    skipped: dict[str, int]
    included: int
    excluded: int
    revision: int
    workspaceId: str
    hours: int
    metric: Metric
    dataset: Dataset
