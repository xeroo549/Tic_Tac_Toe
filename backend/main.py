from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import random
import string

# start with          uv run fastapi dev backend/main.py
app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
rooms = {}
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

def generate_room_id():
    length = 8
    random_string = ''.join(random.choices(string.ascii_letters + string.digits, k=length))
    return(random_string)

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

@app.get("/get-game")
async def get_game():
    return game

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

    if board.board != game["board"]:
        print('not same')
        return {'move': True, 'board' : game["board"]}
    else:
        print('same')
        return  {'move': False}

@app.get("/get-room-id")
async async def get_room_id():
    room_id = generate_room_id()
    return room_id