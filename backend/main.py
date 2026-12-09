import json
from pathlib import Path
from pydantic import BaseModel
from fastapi import FastAPI
from fastapi.responses import FileResponse
from fastapi.middleware.cors import CORSMiddleware

#start with          uv run fastapi dev backend/main.py
app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://127.0.0.1:5500"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
players = {"player": '-'}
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
class Player(BaseModel):
    player: str
class Game(BaseModel):
    board: list
    currentPlayer: str
    winner: str
    isWinning: bool
    currentWinningCombination: list

@app.get("/")
async def read_root():
    return game

@app.put("/send-move")
async def send_move(move: Move):
    print(move)
    player = game["currentPlayer"]
    game["board"][move.row][move.column] = player
    game["currentPlayer"] = "O" if player == "X" else "X"
    return game
@app.put("/check-players")
async def check_players(player: Player):


    return game


@app.put("/update-board")
async def update_board(input_game: Game):
    game["board"] = input_game.board
    game["currentPlayer"] = input_game.currentPlayer
    game["winner"] = input_game.winner
    game["isWinning"] = input_game.isWinning
    game["currentWinningCombination"] = input_game.currentWinningCombination
    print(game)
    return game






