from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
# start with          uv run fastapi dev backend/main.py
app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://127.0.0.1:5500"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
players = {}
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
    player_id: str


class Player(BaseModel):
    player_id: str
class Board(BaseModel):
    board: list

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
    player = players[move.player_id]
    if game["board"][move.row][move.column] == '-' and player == game["currentPlayer"]:
        game["board"][move.row][move.column] = player
        game["currentPlayer"] = "O" if player == "X" else "X"
    return game

@app.put("/join-game")
async def join_game(player: Player):
    print(player)
    if player.player_id in players:
        return {"symbol": players[player.player_id]}
    if len(players) == 0:
        players.update({f"{player.player_id}": "X"})
    elif len(players) == 1:
        players.update({f"{player.player_id}": "O"})
    else:
        return {"error": "Game is full"}

    return {"symbol": players[player.player_id]}

@app.get("/get-board")
async def get_board():
    return game["board"]

@app.put("/refresh")
async def refresh(input_game: Game):
    game["board"] = input_game.board
    game["currentPlayer"] = input_game.currentPlayer
    game["winner"] = input_game.winner
    game["isWinning"] = input_game.isWinning
    game["currentWinningCombination"] = input_game.currentWinningCombination
    print(game)
    return game

@app.put("/check-opponent-move")
async def check_opponent_move(board: Board):
    print(f'check opponent move with params: {board}')
    print(f'input {board}')
    board.board[2][2]='SPT'
    print(f'input {board}')
    print(f'BE    board {game["board"]}')
    if board != game["board"]:
        return {'move': True, 'board' : f'{game["board"]}'}
    else:
        return  {'move': False}
