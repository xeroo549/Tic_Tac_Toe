import json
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
    row: int
    column: int
class Game(BaseModel):
    board: list
    currentPlayer: str
    winner: str
    isWinning: bool
    currentWinningCombination: list

BASE_DIR = Path(__file__).resolve().parent.parent
FRONTEND_DIR = BASE_DIR / "frontend"

app.mount(
    "/static",
    StaticFiles(directory=FRONTEND_DIR),
    name="static"
)

@app.get("/")
async def read_root():
    return game

@app.put("/process-move")
async def get_move(move: Move):
    player = game["currentPlayer"]
    game["board"][move.row][move.column] = player
    game["currentPlayer"] = "O" if player == "X" else "X"
    return game

@app.put("/update-board")
async def get_move(input_game: Game):
    game["board"] = input_game.board
    game["currentPlayer"] = input_game.currentPlayer
    game["winner"] = input_game.winner
    game["isWinning"] = input_game.isWinning
    game["currentWinningCombination"] = input_game.currentWinningCombination
    print(game)
    return game








