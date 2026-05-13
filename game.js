const COLS = 10;
const ROWS = 20;
const BLOCK_SIZE = 28;
const PREVIEW_BLOCK_SIZE = 22;

const COLORS = {
  I: '#00d4ff',
  O: '#ffd700',
  T: '#a855f7',
  S: '#22c55e',
  Z: '#ef4444',
  J: '#3b82f6',
  L: '#f97316'
};

const SHAPES = {
  I: [[1, 1, 1, 1]],
  O: [[1, 1], [1, 1]],
  T: [[0, 1, 0], [1, 1, 1]],
  S: [[0, 1, 1], [1, 1, 0]],
  Z: [[1, 1, 0], [0, 1, 1]],
  J: [[1, 0, 0], [1, 1, 1]],
  L: [[0, 0, 1], [1, 1, 1]]
};

const LEVEL_SPEED = {
  1: 800, 2: 650, 3: 500, 4: 380, 5: 280,
  6: 220, 7: 160, 8: 120, 9: 80, 10: 60
};

const CLEAR_DURATION = 10;

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const nextCanvas = document.getElementById('nextCanvas');
const nextCtx = nextCanvas.getContext('2d');

canvas.width = COLS * BLOCK_SIZE;
canvas.height = ROWS * BLOCK_SIZE;
nextCanvas.width = 4 * PREVIEW_BLOCK_SIZE;
nextCanvas.height = 4 * PREVIEW_BLOCK_SIZE;

let board = [];
let currentPiece = null;
let nextPiece = null;
let score = 0;
let level = 1;
let lines = 0;
let gameLoop = null;
let isPaused = false;
let isGameOver = false;
let clearingRows = null;
let clearFrame = 0;
let gameMode = 'classic';

function createBoard() {
  board = [];
  for (let r = 0; r < ROWS; r++) {
    board.push(new Array(COLS).fill(0));
  }
}

function createPiece(type) {
  const shape = SHAPES[type].map(row => [...row]);
  return {
    type,
    shape,
    color: COLORS[type],
    x: Math.floor(COLS / 2) - Math.ceil(shape[0].length / 2),
    y: 0
  };
}

function getRandomPieceType() {
  const types = Object.keys(SHAPES);
  return types[Math.floor(Math.random() * types.length)];
}

function drawBlock(ctx, x, y, color, blockSize) {
  ctx.fillStyle = color;
  ctx.fillRect(x * blockSize + 1, y * blockSize + 1, blockSize - 2, blockSize - 2);

  ctx.fillStyle = 'rgba(255,255,255,0.3)';
  ctx.fillRect(x * blockSize + 1, y * blockSize + 1, blockSize - 2, 4);

  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.fillRect(x * blockSize + 1, y * blockSize + blockSize - 5, blockSize - 2, 4);
}

function drawBoard() {
  ctx.fillStyle = '#0a0a15';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (board[r][c]) {
        if (clearingRows && clearingRows.includes(r)) {
          if (clearFrame % 2 === 0) {
            drawBlock(ctx, c, r, '#ffffff', BLOCK_SIZE);
          } else {
            drawBlock(ctx, c, r, board[r][c], BLOCK_SIZE);
          }
        } else {
          drawBlock(ctx, c, r, board[r][c], BLOCK_SIZE);
        }
      }
    }
  }
}

function drawPiece() {
  if (!currentPiece) return;

  currentPiece.shape.forEach((row, dy) => {
    row.forEach((cell, dx) => {
      if (cell) {
        drawBlock(ctx, currentPiece.x + dx, currentPiece.y + dy, currentPiece.color, BLOCK_SIZE);
      }
    });
  });
}

function drawNextPiece() {
  nextCtx.fillStyle = '#0a0a15';
  nextCtx.fillRect(0, 0, nextCanvas.width, nextCanvas.height);

  if (!nextPiece) return;

  const offsetX = (4 - nextPiece.shape[0].length) / 2;
  const offsetY = (4 - nextPiece.shape.length) / 2;

  nextPiece.shape.forEach((row, dy) => {
    row.forEach((cell, dx) => {
      if (cell) {
        drawBlock(nextCtx, offsetX + dx, offsetY + dy, nextPiece.color, PREVIEW_BLOCK_SIZE);
      }
    });
  });
}

function isValidMove(piece, offsetX, offsetY, newShape) {
  const shape = newShape || piece.shape;

  for (let dy = 0; dy < shape.length; dy++) {
    for (let dx = 0; dx < shape[dy].length; dx++) {
      if (shape[dy][dx]) {
        const newX = piece.x + dx + offsetX;
        const newY = piece.y + dy + offsetY;

        if (newX < 0 || newX >= COLS || newY >= ROWS) {
          return false;
        }

        if (newY >= 0 && board[newY][newX]) {
          return false;
        }
      }
    }
  }

  return true;
}

function rotatePiece() {
  const shape = currentPiece.shape;
  const rows = shape.length;
  const cols = shape[0].length;

  const rotated = [];
  for (let c = 0; c < cols; c++) {
    const newRow = [];
    for (let r = rows - 1; r >= 0; r--) {
      newRow.push(shape[r][c]);
    }
    rotated.push(newRow);
  }

  if (isValidMove(currentPiece, 0, 0, rotated)) {
    currentPiece.shape = rotated;
  } else if (isValidMove(currentPiece, -1, 0, rotated)) {
    currentPiece.x -= 1;
    currentPiece.shape = rotated;
  } else if (isValidMove(currentPiece, 1, 0, rotated)) {
    currentPiece.x += 1;
    currentPiece.shape = rotated;
  } else if (isValidMove(currentPiece, -2, 0, rotated)) {
    currentPiece.x -= 2;
    currentPiece.shape = rotated;
  } else if (isValidMove(currentPiece, 2, 0, rotated)) {
    currentPiece.x += 2;
    currentPiece.shape = rotated;
  }
}

function lockPiece() {
  currentPiece.shape.forEach((row, dy) => {
    row.forEach((cell, dx) => {
      if (cell) {
        const y = currentPiece.y + dy;
        const x = currentPiece.x + dx;

        if (y < 0) {
          gameOver();
          return;
        }

        board[y][x] = currentPiece.color;
      }
    });
  });

  checkAndAnimateClear();
}

function checkAndAnimateClear() {
  const rowsToClear = [];

  for (let r = ROWS - 1; r >= 0; r--) {
    if (board[r].every(cell => cell !== 0)) {
      rowsToClear.push(r);
    }
  }

  if (rowsToClear.length === 0) {
    spawnNextPiece();
    return;
  }

  clearingRows = rowsToClear;
  clearFrame = 0;

  clearInterval(gameLoop);
  gameLoop = setInterval(clearAnimationTick, 60);
}

function clearAnimationTick() {
  clearFrame++;

  if (clearFrame >= CLEAR_DURATION) {
    clearInterval(gameLoop);

    const count = clearingRows.length;
    for (let r = ROWS - 1; r >= 0; r--) {
      if (board[r].every(cell => cell !== 0)) {
        board.splice(r, 1);
        board.unshift(new Array(COLS).fill(0));
        r++;
      }
    }

    clearingRows = null;
    clearFrame = 0;

    const pointsTable = { 1: 100, 2: 300, 3: 500, 4: 800 };
    score += (pointsTable[count] || 0) * level;
    lines += count;

    const newLevel = Math.floor(lines / 10) + 1;
    if (newLevel > level && newLevel <= 10) {
      level = newLevel;
    }

    updateUI();
    spawnNextPiece();

    gameLoop = setInterval(gameStep, LEVEL_SPEED[level] || 60);
    draw();
    return;
  }

  draw();
}

function spawnNextPiece() {
  currentPiece = nextPiece || createPiece(getRandomPieceType());
  nextPiece = createPiece(getRandomPieceType());
  drawNextPiece();

  if (!isValidMove(currentPiece, 0, 0)) {
    gameOver();
  }
}

function moveLeft() {
  if (isValidMove(currentPiece, -1, 0)) {
    currentPiece.x--;
  }
}

function moveRight() {
  if (isValidMove(currentPiece, 1, 0)) {
    currentPiece.x++;
  }
}

function moveDown() {
  if (isValidMove(currentPiece, 0, 1)) {
    currentPiece.y++;
    return true;
  }
  return false;
}

function hardDrop() {
  while (moveDown()) {
    score += 2;
  }
  lockPiece();
  updateUI();
}

function gameOver() {
  isGameOver = true;
  clearInterval(gameLoop);
  gameLoop = null;

  document.getElementById('overlayTitle').textContent = i18n.t('gameOver');
  document.getElementById('overlayScore').textContent = i18n.t('finalScore') + ': ' + score;
  document.getElementById('restartBtn').textContent = i18n.t('restart');
  document.getElementById('gameOverlay').classList.remove('hidden');
}

function resetGame() {
  isGameOver = false;
  isPaused = false;
  clearingRows = null;
  clearFrame = 0;
  score = 0;
  level = 1;
  lines = 0;

  createBoard();
  spawnNextPiece();
  updateUI();

  document.getElementById('gameOverlay').classList.add('hidden');

  if (gameLoop) {
    clearInterval(gameLoop);
  }
  gameLoop = setInterval(gameStep, LEVEL_SPEED[1]);
}

function gameStep() {
  if (isPaused || isGameOver || clearingRows) return;

  if (!moveDown()) {
    lockPiece();
  }

  draw();
}

function updateUI() {
  document.getElementById('score').textContent = score;
  document.getElementById('level').textContent = level;
  document.getElementById('lines').textContent = lines;
}

function draw() {
  drawBoard();
  drawPiece();
}

function togglePause() {
  if (isGameOver) return;

  isPaused = !isPaused;

  if (isPaused) {
    clearInterval(gameLoop);
    document.getElementById('overlayTitle').textContent = i18n.t('paused');
    document.getElementById('overlayScore').textContent = '';
    document.getElementById('restartBtn').textContent = i18n.t('resume');
    document.getElementById('gameOverlay').classList.remove('hidden');
  } else {
    document.getElementById('gameOverlay').classList.add('hidden');
    gameLoop = setInterval(gameStep, LEVEL_SPEED[level]);
  }
}

document.addEventListener('keydown', (e) => {
  if (isGameOver && e.key !== 'Enter') {
    return;
  }

  if (e.key === 'p' || e.key === 'P') {
    togglePause();
    return;
  }

  if (isPaused || isGameOver) {
    if (e.key === 'Enter') {
      if (isGameOver) {
        resetGame();
      } else {
        togglePause();
      }
    }
    return;
  }

  switch (e.key) {
    case 'ArrowLeft':
      e.preventDefault();
      moveLeft();
      draw();
      break;
    case 'ArrowRight':
      e.preventDefault();
      moveRight();
      draw();
      break;
    case 'ArrowDown':
      e.preventDefault();
      if (moveDown()) {
        score += 1;
        updateUI();
      }
      draw();
      break;
    case 'ArrowUp':
      e.preventDefault();
      rotatePiece();
      draw();
      break;
    case ' ':
      e.preventDefault();
      hardDrop();
      draw();
      break;
  }
});

document.getElementById('restartBtn').addEventListener('click', () => {
  if (isGameOver) {
    resetGame();
  } else if (isPaused) {
    togglePause();
  }
});

function initGame(mode) {
  if (gameLoop) {
    clearInterval(gameLoop);
    gameLoop = null;
  }
  gameMode = mode || 'classic';
  createBoard();
  spawnNextPiece();
  draw();
  updateUI();
  gameLoop = setInterval(gameStep, LEVEL_SPEED[1]);
}