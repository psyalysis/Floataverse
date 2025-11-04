const socket = io();
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

let players = {};
let myPlayerId = null;

const keys = {};
const speed = 5;

socket.on('connect', () => {
  myPlayerId = socket.id;
});

socket.on('currentPlayers', (serverPlayers) => {
  players = serverPlayers;
});

socket.on('playerJoined', (player) => {
  players[player.id] = player;
});

socket.on('playerMoved', (data) => {
  if (players[data.id]) {
    players[data.id].x = data.x;
    players[data.id].y = data.y;
  }
});

socket.on('playerLeft', (playerId) => {
  delete players[playerId];
});

window.addEventListener('keydown', (e) => {
  keys[e.key.toLowerCase()] = true;
});

window.addEventListener('keyup', (e) => {
  keys[e.key.toLowerCase()] = false;
});

function update() {
  if (!myPlayerId || !players[myPlayerId]) return;
  
  let moved = false;
  let player = players[myPlayerId];
  let newX = player.x;
  let newY = player.y;

  if (keys['w']) {
    newY -= speed;
    moved = true;
  }
  if (keys['s']) {
    newY += speed;
    moved = true;
  }
  if (keys['a']) {
    newX -= speed;
    moved = true;
  }
  if (keys['d']) {
    newX += speed;
    moved = true;
  }

  if (moved) {
    newX = Math.max(10, Math.min(canvas.width - 10, newX));
    newY = Math.max(10, Math.min(canvas.height - 10, newY));
    
    player.x = newX;
    player.y = newY;
    
    socket.emit('playerMove', {
      x: player.x,
      y: player.y
    });
  }
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  
  for (let id in players) {
    const player = players[id];
    ctx.beginPath();
    ctx.arc(player.x, player.y, 10, 0, Math.PI * 2);
    ctx.fillStyle = 'blue';
    ctx.fill();
  }
}

function gameLoop() {
  update();
  draw();
  requestAnimationFrame(gameLoop);
}

gameLoop();

