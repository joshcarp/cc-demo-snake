import os
from pathlib import Path

from fastapi import FastAPI
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

STATIC_DIR = Path(__file__).parent / "static"
MAX_SCORES = 50
TOP_N = 10

app = FastAPI(title="cc-demo-snake")
app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")

scores: list[dict] = []


class ScoreIn(BaseModel):
    name: str = Field(min_length=1, max_length=12)
    score: int = Field(ge=0, le=1_000_000)


@app.get("/")
def index():
    return FileResponse(STATIC_DIR / "index.html")


@app.get("/api/scores")
def list_scores():
    return {"scores": scores[:TOP_N]}


@app.post("/api/scores")
def add_score(entry: ScoreIn):
    scores.append({"name": entry.name.strip(), "score": entry.score})
    scores.sort(key=lambda s: s["score"], reverse=True)
    del scores[MAX_SCORES:]
    return {"scores": scores[:TOP_N]}


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("main:app", host="0.0.0.0", port=int(os.environ.get("PORT", 8080)))
