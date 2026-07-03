from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI()


class Message(BaseModel):
    role: str
    content: str


class SuggestRequest(BaseModel):
    project_path: str
    conversation_history: list[Message]


class SuggestResponse(BaseModel):
    suggestion: str


@app.post("/suggest", response_model=SuggestResponse)
async def suggest(request: SuggestRequest) -> SuggestResponse:
    return SuggestResponse(suggestion="Suggestion from the server")
