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
let gameReady = false
for (let j = 0; j < 3; j++) {
    for (let i = 0; i < 3; i++) {
        let cell = `<rect id="${i}-${j}" onclick="moveOn(${i}, ${j})" x="${i * 100}" y="${j * 100}" width="100" height="100" fill="#151922" stroke="#424B5A" stroke-width="5"/>`;
        board.insertAdjacentHTML('beforeend', cell);
    }
}
function calculateLine() {
    for (let i = 0; i < 3; i++) {
        if (game.board[i][0] === game.board[i][1] && game.board[i][0] === game.board[i][2] && game.board[i][0] !== '-') {
            return `<line x1="${i * 100 + 50}" y1="10" x2="${i * 100 + 50}" y2="290" stroke="#ffffffe0" stroke-width="4" stroke-linecap="round"/>`;
        }
        if (game.board[0][i] === game.board[1][i] && game.board[1][i] === game.board[2][i] && game.board[0][i] !== '-') {
            return `<line x1="10" y1="${i * 100 + 50}" x2="290" y2="${i * 100 + 50}" stroke="#ffffffe0" stroke-width="4" stroke-linecap="round"/>`;
        }
    }
    for (let i = 0; i < 2; i++) {
        let x = i === 0 ? 0 : 2;
        let y = i === 0 ? 2 : 0;
        if (game.board[0][x] === game.board[1][1] && game.board[1][1] === game.board[2][y] && game.board[1][1] !== '-') {
            return i === 0
                ? `<line x1="10" y1="10" x2="290" y2="290" stroke="#ffffffe0" stroke-width="4" stroke-linecap="round"/>`
                : `<line x1="290" y1="10" x2="10" y2="290" stroke="#ffffffe0" stroke-width="4" stroke-linecap="round"/>`;
        }
    }
}
function checkWinner() {
    let newLine = calculateLine();

    if (newLine) {
        game.winner = game.currentPlayer === 'X' ? 'O' : 'X';
        game.isWinning = true;
        info_text.textContent = `Player ${game.winner} wins!`;

        board.insertAdjacentHTML('beforeend', newLine);
        return true;
    }
}

async function moveOn(x, y) {
    if (game.board[x][y] !== '-' || game.winner !== '-') return;
    let newShape = '';
    if (game.board[x][y] !== 'O' && game.board[x][y] !== 'X' && game.currentPlayer === 'X') {
        newShape = `
            <line x1="${x * 100 + 20}" y1="${y * 100 + 20}" x2="${x * 100 + 80}" y2="${y * 100 + 80}" stroke="red" stroke-width="8" stroke-linecap="round"/>
            <line x1="${x * 100 + 80}" y1="${y * 100 + 20}" x2="${x * 100 + 20}" y2="${y * 100 + 80}" stroke="red" stroke-width="8" stroke-linecap="round"/>`;
        game.board[x][y] = 'X';
        game.currentPlayer = 'O';
        info_text.textContent = `Current player: ${game.currentPlayer}`;
    } else if (game.board[x][y] === '-' && game.currentPlayer === 'O') {
        newShape = `
            <circle cx="${x * 100 + 50}" cy="${y * 100 + 50}" r="30" stroke="blue" stroke-width="8" fill="none"/>`;
        game.board[x][y] = 'O';
        game.currentPlayer = 'X';
        info_text.textContent = `Current player: ${game.currentPlayer}`;
    }
    board.insertAdjacentHTML('beforeend', newShape);
    const gameOver = checkWinner();
    await sendMove(x, y);
    if (gameOver) {
        window.setTimeout(() => {
            refresh();
        }, 2000);
    }
}
async function update_board() {
    const url = "http://127.0.0.1:8000/";
    try {
        const response = await fetch(url);

        if (!response.ok) {
            throw new Error(`Server error: ${response.status}`);
        }
        const server_board = await response.json();
        console.log("Board received:", server_board);
    } catch (error) {
        console.error("Updating board failed:", error);
    }
}
async function refresh() {
    const url = "http://127.0.0.1:8000/multiplayer-game-index.html";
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
        info_text.textContent = `Current player: ${game.currentPlayer}`;

    } catch (error) {
        console.error("Refresh failed:", error);
    }

}

async function sendMove(x, y) {
    const url = "http://127.0.0.1:8000/process-move";
    try {
        const response = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ row: x, column: y })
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