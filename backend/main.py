
from pathlib import Path

from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse

app = FastAPI()

BASE_DIR = Path(__file__).resolve().parent.parent
FRONTEND_DIR = BASE_DIR / "frontend"

app.mount(
    "/static",
    StaticFiles(directory=FRONTEND_DIR),
    name="static"
)

@app.get("/")
async def read_root():
    return FileResponse(FRONTEND_DIR / "index.html")


@app.get("/local-game-index.html")
async def local_game():
    return FileResponse(FRONTEND_DIR / "local-game-index.html")


@app.get("/multiplayer-game-index.html")
async def multiplayer():
    return FileResponse(FRONTEND_DIR / "multiplayer-game-index.html")


