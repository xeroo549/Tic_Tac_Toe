from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from secrets import choice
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
def generate_room_id():
    length = 8
    random_string = ''.join([choice(string.ascii_uppercase + string.digits) for _ in range(length)])
    return random_string

def create_game():
    return {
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

def create_room():
    return {
        "players": {},
        "game": create_game()
    }

def get_room(room_id: str):
    room = rooms.get(room_id)
    if room == None:
        raise HTTPException(status_code=404, detail="Room not found")
    return room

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
    return rooms

@app.put("/send-move/{room_id}")
async def send_move(move: Move, room_id: str):
    print(move)
    current_room = get_room(room_id)
    player = current_room["players"][move.player_id]
    if current_room["game"]["board"][move.row][move.column] == '-' and player == current_room["game"]["currentPlayer"]:
        current_room["game"]["board"][move.row][move.column] = player
        current_room["game"]["currentPlayer"] = "O" if player == "X" else "X"
    return current_room["game"]

@app.put("/join-game/{room_id}")
async def join_game(player: Player, room_id: str):
    if room_id not in rooms:
        rooms.update({f"{room_id}":create_room()})
    print(player)
    current_room = get_room(room_id)
    if player.player_id in current_room["players"]:
        return {"symbol": current_room["players"][player.player_id]}
    if len(current_room["players"]) == 0:
        current_room["players"].update({f"{player.player_id}": "X"})
    elif len(current_room["players"]) == 1:
        current_room["players"].update({f"{player.player_id}": "O"})
    else:
        raise HTTPException(status_code=409, detail="Game is full")

    return {"symbol": current_room["players"][player.player_id]}

@app.get("/get-game/{room_id}")
async def get_game(room_id: str):
    current_room = get_room(room_id)
    return current_room["game"]

@app.put("/refresh/{room_id}")
async def refresh(input_game: Game, room_id: str):
    current_room = get_room(room_id)
    current_room.game["board"] = input_game.board
    current_room.game["currentPlayer"] = input_game.currentPlayer
    current_room.game["winner"] = input_game.winner
    current_room.game["isWinning"] = input_game.isWinning
    current_room.game["currentWinningCombination"] = input_game.currentWinningCombination
    return current_room.game

@app.put("/check-opponent-move/{room_id}")
async def check_opponent_move(board: Board, room_id: str):
    current_room = get_room(room_id)
    print(current_room)
    if board.board != current_room["game"]["board"]:
        return {'move': True, 'board' : current_room["game"]["board"]}
    else:
        return  {'move': False}

@app.get("/get-room-id")
async def get_room_id():
    room_id = generate_room_id()
    print(room_id)
    return room_id