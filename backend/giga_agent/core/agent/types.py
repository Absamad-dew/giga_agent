from typing import TypedDict, Annotated, Literal
from typing_extensions import NotRequired
from langchain.messages import AnyMessage
from langgraph.graph import add_messages


class TodoItem(TypedDict):
    """Один пункт плана. Хранится в AgentState["plan"]."""

    id: str
    title: str
    status: Literal["pending", "in_progress", "completed", "skipped"]
    note: NotRequired[str]  # краткий результат или причина skip


class CollectionMetadata(TypedDict):
    description: str


class Collection(TypedDict):
    name: str
    uuid: str
    metadata: CollectionMetadata


class Secret(TypedDict):
    name: str
    value: str
    description: str | None


class AgentState(TypedDict):  # noqa: D101
    messages: Annotated[list[AnyMessage], add_messages]
    kernel_id: str
    tool_call_index: int
    tools: list
    collections: list[Collection]
    mcp_tools: list[dict[str, dict]]
    instructions: str
    secrets: list[Secret]
    # Planning mode (см. docs/PLANNING_MODE.md). Дефолтный reducer = replace.
    plan: NotRequired[list[TodoItem]]
    mode: NotRequired[Literal["normal", "plan"]]


class Context(TypedDict):
    identity: str
