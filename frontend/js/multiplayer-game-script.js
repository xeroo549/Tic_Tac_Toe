let game = {
    board: [['-', '-', '-'],
    ['-', '-', '-'],
    ['-', '-', '-']],
    currentPlayer: 'X',
    winner: '-',
    isWinning: false,
    currentWinningCombination: []
}
let board = document.querySelector('#board')
let info_text = document.querySelector('#info-text')
const api_url = "http://127.0.0.1:8000"//https://tic-tac-toe-api-voua.onrender.com
let current_url = new URL(window.location.href)
let myPlayer = localStorage.getItem('player');
let mySymbol = localStorage.getItem('symbol');
let currentRoomId = localStorage.getItem('room_id');
if (!myPlayer) {
    myPlayer = crypto.randomUUID();
    localStorage.setItem('player', myPlayer);
}

function copyText() {
    const url = window.location.href;
    navigator.clipboard.writeText(url);
}

for (let j = 0; j < 3; j++) {
    for (let i = 0; i < 3; i++) {
        let cell = `<rect id="${i}-${j}" onclick="moveOn(${i}, ${j})" x="${i * 100}" y="${j * 100}" width="100" height="100" fill="#151922" stroke="#424B5A" stroke-width="5"/>`;
        board.insertAdjacentHTML('beforeend', cell);
    }
}

async function initializeGame() {
    await join_game(myPlayer);
    let room_id = current_url.searchParams.get('room');
    console.log("Room ID: ",room_id)
    if (!room_id) {
        room_id = await get_room_id();
    }
    localStorage.setItem('room_id', room_id);
    currentRoomId = room_id
    const currentUrl = new URL(window.location.href);
    currentUrl.searchParams.set('room', room_id);
    window.history.replaceState({}, '', currentUrl);
    let server_board = await get_game();
    drawBoard(server_board.board);
    isWinning();
    isDraw();
    if (mySymbol === game.currentPlayer) {
        info_text.textContent = `Your move`;
    } else {
        info_text.textContent = `Waiting for opponent's move...`;
        console.log(mySymbol, game.currentPlayer);
        await hasOpponentMoved();
    }
}

initializeGame()
function drawBoard(input_board) {
    board.querySelectorAll("line, circle").forEach(el => el.remove());
    let newShape = '';
    for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
            if (input_board[i][j] === 'X') {
                newShape += `
                    <line x1="${i * 100 + 20}" y1="${j * 100 + 20}" x2="${i * 100 + 80}" y2="${j * 100 + 80}" stroke="red" stroke-width="8" stroke-linecap="round"/>
                    <line x1="${i * 100 + 80}" y1="${j * 100 + 20}" x2="${i * 100 + 20}" y2="${j * 100 + 80}" stroke="red" stroke-width="8" stroke-linecap="round"/>`;
            } else if (input_board[i][j] === 'O') {
                newShape += `
                    <circle cx="${i * 100 + 50}" cy="${j * 100 + 50}" r="30" stroke="blue" stroke-width="8" fill="none"/>`;
            }
        }
    }
    board.insertAdjacentHTML('beforeend', newShape);
    board.style.pointerEvents = "auto";
}

function drawWinningLine() {
    let result = checkWinner();
    if (result.type === 'row') {
        return `<line x1="${result.idx * 100 + 50}" y1="10" x2="${result.idx * 100 + 50}" y2="290" stroke="#ffffffe0" stroke-width="4" stroke-linecap="round"/>`;
    } else if (result.type === 'column') {
        return `<line x1="10" y1="${result.idx * 100 + 50}" x2="290" y2="${result.idx * 100 + 50}" stroke="#ffffffe0" stroke-width="4" stroke-linecap="round"/>`;
    } else if (result.type === 'top-left') {
        return `<line x1="10" y1="10" x2="290" y2="290" stroke="#ffffffe0" stroke-width="4" stroke-linecap="round"/>`;
    } else if (result.type === 'top-right') {
        return `<line x1="290" y1="10" x2="10" y2="290" stroke="#ffffffe0" stroke-width="4" stroke-linecap="round"/>`;
    } else return false
}
function checkWinner() {
    for (let i = 0; i < 3; i++) {
        if (game.board[i][0] === game.board[i][1] && game.board[i][0] === game.board[i][2] && game.board[i][0] !== '-') {
            return { winner: true, symbol: game.board[i][0], type: 'row', idx: i };
        }
        if (game.board[0][i] === game.board[1][i] && game.board[1][i] === game.board[2][i] && game.board[0][i] !== '-') {
            return { winner: true, symbol: game.board[0][i], type: 'column', idx: i };
        }
    }
    for (let i = 0; i < 2; i++) {
        let x = i === 0 ? 0 : 2;
        let y = i === 0 ? 2 : 0;
        if (game.board[0][x] === game.board[1][1] && game.board[1][1] === game.board[2][y] && game.board[1][1] !== '-') {
            return i === 0
                ? { winner: true, symbol: game.board[1][1], type: 'top-left', idx: i }
                : { winner: true, symbol: game.board[1][1], type: 'top-right', idx: i };
        }
    }
    return { winner: false };
}
function isWinning() {
    let winningCombinationLine = drawWinningLine();

    if (winningCombinationLine) {
        game.winner = checkWinner().symbol;
        game.isWinning = true;
        board.insertAdjacentHTML('beforeend', winningCombinationLine);
        info_text.textContent = `Player ${game.winner} wins!`;
        window.setTimeout(() => {
            refresh();
        }, 2000);
    }

}
function isDraw() {
    let board = ''
    for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
            if (game.board[i][j] === '-') {
                return false;
            } else {
                board += game.board[i][j];
            }
        }
    }
    if (!board.includes('-') && !game.isWinning) {
        info_text.textContent = `It's a draw!`;
        window.setTimeout(() => {
            info_text.textContent = `It's a draw!`;
            refresh();
        }, 2000);
        return true;
    }
    return false;
}
async function hasOpponentMoved() {
    if (game.winner !== '-') return;
    const timeoutID = window.setTimeout(async () => {
        let new_board = await check_opponent_move(currentRoomId);
        if (new_board.move) {
            let server_board = await get_game();
            drawBoard(server_board.board);
            isWinning();
            let draw = isDraw();
            console.log("Opponent has moved:", new_board.board);
            if (game.winner === '-' && !draw) {
                info_text.textContent = `Your move`;
            }
            clearTimeout(timeoutID);
        } else {
            if (game.winner !== '-' || isDraw()) return;
            info_text.textContent = `Waiting for opponent's move...`;
            hasOpponentMoved();
        }
    }, 1000);
}


async function moveOn(x, y) {
    console.log(`Clicked on cell: (${x}, ${y})`);
    await get_game();
    if (mySymbol !== game.currentPlayer) return;
    if (game.board[x][y] !== '-' || game.winner !== '-') return;
    if (mySymbol === game.currentPlayer) {
        info_text.textContent = `Your move`;
    } else {
        info_text.textContent = `Waiting for opponent's move...`;
    }
    await send_move(x, y, myPlayer);
    let server_board = await get_game();
    drawBoard(server_board.board);
    isWinning();
    let draw = isDraw();
    if (game.winner === '-' && !draw) await hasOpponentMoved();
}

async function refresh() {
    const url = `${api_url}/refresh/${currentRoomId}`;
    try {
        const response = await fetch(url, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                board: [['-', '-', '-'],
                ['-', '-', '-'],
                ['-', '-', '-']],
                currentPlayer: 'X',
                winner: '-',
                isWinning: false,
                currentWinningCombination: []
            })
        });

        if (!response.ok) {
            throw new Error(`Server error: ${response.status}`);
        }

        const refreshedGame = await response.json();
        game = refreshedGame;
        board.querySelectorAll("line, circle").forEach(el => el.remove());
        if (mySymbol === game.currentPlayer) {
            info_text.textContent = `Your move`;
        } else {
            info_text.textContent = `Waiting for opponent's move...`;
            await hasOpponentMoved();
        }

    } catch (error) {
        console.error("Refresh failed:", error);
    }

}
async function join_game(myPlayer) {
    const url = `${api_url}/join-game/${currentRoomId}`;
    try {
        const response = await fetch(url, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ player_id: myPlayer })
        });

        if (!response.ok) {
            throw new Error(`Server error: ${response.status}`);
        }

        const data = await response.json();
        console.log("data",data)
        mySymbol = data.symbol;
        localStorage.setItem('symbol', mySymbol);
        console.log("You are:", data);
        if (!response.ok) {
            console.error("Details:", await response.json());
        }
    } catch (error) {
        console.error("Failed to join game:", error);
    }


}

async function get_room_id() {
    const url = `${api_url}/get-room-id`;
    try {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`Server error: ${response.status}`);
        }

        const room_id = await response.json();
    
        if (!response.ok) {
            console.error("Details:", await response.json());
        }
        return room_id
    } catch (error) {
        console.error("Failed to join game:", error);
    }


}

async function send_move(x, y, myPlayer) {
    const url = `${api_url}/send-move/${currentRoomId}`;
    try {
        const response = await fetch(url, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ row: x, column: y, player_id: myPlayer })
        });

        if (!response.ok) {
            throw new Error(`Server error: ${response.status}`);
        }

        const game = await response.json();
        console.log("Move sent successfully:", game);
    } catch (error) {
        console.error("Move failed:", error);
    }

}
async function get_game() {
    const url = `${api_url}/get-game/${currentRoomId}`;
    try {
        const response = await fetch(url, {
            method: "GET",
            headers: { "Content-Type": "application/json" }
        });
        const server_game = await response.json();
        game.currentPlayer = server_game.currentPlayer;
        game.board = server_game.board;
        return server_game;
    } catch (error) {
        console.error("Failed to get game:", error);
    }
}

async function check_opponent_move(currentRoomId) {
    const url = `${api_url}/check-opponent-move/${currentRoomId}`;
    try {
        const response = await fetch(url, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ board: game.board })
        });
        const board = await response.json();
        console.log(board)
        console.log("Opponent move checked:", board);
        return board;
    } catch (error) {
        console.error("Failed to check opponent move:", error);
    }
}