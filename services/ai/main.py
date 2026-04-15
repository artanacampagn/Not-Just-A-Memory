from fastapi import FastAPI
from pydantic import BaseModel

from pipeline.rag import generate_response

app = FastAPI(title="njam-ai")


class GenerateRequest(BaseModel):
    query: str
    personaId: str
    sessionId: str | None = None
    childMode: bool = False
    history: list[dict] = []


@app.get('/health')
def health():
    return {"ok": True}


@app.post('/generate')
async def generate(payload: GenerateRequest):
    return await generate_response(payload.query, payload.personaId, payload.childMode)
