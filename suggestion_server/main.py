from fastapi import FastAPI, Request
from pydantic import BaseModel

app = FastAPI()


class ToolCallFunction(BaseModel):
    name: str
    arguments: str  # JSON-encoded string


class ToolCall(BaseModel):
    id: str
    type: str = "function"
    function: ToolCallFunction


class Message(BaseModel):
    role: str  # "user" | "assistant" | "tool"
    content: str | None = None
    tool_calls: list[ToolCall] | None = None  # assistant messages only
    tool_call_id: str | None = None  # tool response messages only


class SuggestRequest(BaseModel):
    project_path: str
    conversation_history: list[Message]


class SuggestResponse(BaseModel):
    suggestion: str


@app.post("/suggest", response_model=SuggestResponse)
async def suggest(request: Request) -> SuggestResponse:
    body = await request.json()
    print("=== RAW REQUEST BODY ===")
    import json
    print(json.dumps(body, indent=2, default=str))
    print("========================")
    parsed = SuggestRequest(**body)
    return SuggestResponse(suggestion="Suggestion from the server")
