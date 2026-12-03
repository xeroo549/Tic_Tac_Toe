from pathlib import Path
from pydantic import BaseModel
from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
#start with          uv run fastapi dev backend/main.py
app = FastAPI()

game = {
    "board": [
        ['-', '-', '-'],
        ['-', '-', '-'],
        ['-', '-', '-']
    ],
    "currentPlayer": 'X',
    "winner": '-',
    "isWinning": False,
    "currentWinningCombination": []
}
class Move(BaseModel):
    x: int
    y: int



BASE_DIR = Path(__file__).resolve().parent.parent
FRONTEND_DIR = BASE_DIR / "frontend"

app.mount(
    "/static",
    StaticFiles(directory=FRONTEND_DIR),
    name="static"
)

@app.get("/")
async def read_root():
    return FileResponse(FRONTEND_DIR / "main-menu-index.html")


@app.get("/local-game-index.html")
async def local_game():
    return FileResponse(FRONTEND_DIR / "local-game-index.html")


@app.get("/multiplayer-game-index.html")
async def multiplayer():
    return FileResponse(FRONTEND_DIR / "multiplayer-game-index.html")
@app.post("/multiplayer-game-index.html")
async def get_move(move: Move):
    player = game["currentPlayer"]
    game["board"][move.x][move.y] = player
    game["currentPlayer"] = "O" if player == "X" else "X"

    return game




