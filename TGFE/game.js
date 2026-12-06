const games = [
  { id: "snake", name: "Snake", emoji: "🐍", category: "ARCADE CLASSIC", description: "Eat, grow, and try not to run into yourself.", hint: "Use the arrow keys or WASD. On a phone, use the buttons below." },
  { id: "tictactoe", name: "Tic-Tac-Toe", emoji: "⭕", category: "TWO-PLAYER FAVORITE", description: "Get three in a row to win.", hint: "Take turns with a friend. X goes first." },
  { id: "memory", name: "Memory Match", emoji: "🧠", category: "A LITTLE BRAIN TRAINING", description: "Flip cards and find all the matching pairs.", hint: "Choose two cards at a time and remember where they are." },
  { id: "pong", name: "Pong", emoji: "🏓", category: "ARCADE CLASSIC", description: "Keep the ball in play against the computer.", hint: "Move with W/S or ↑/↓. First to 5 points wins. Touch the game to move on mobile." },
  { id: "2048", name: "2048", emoji: "🔢", category: "NUMBER PUZZLE", description: "Slide tiles together and make it to 2048.", hint: "Use the arrow keys or swipe the board." },
  { id: "minesweeper", name: "Minesweeper", emoji: "💣", category: "PUZZLE CLASSIC", description: "Clear the field without clicking a mine.", hint: "Left-click to reveal; right-click to flag a suspected mine." },
  { id: "breakout", name: "Breakout", emoji: "🧱", category: "ARCADE CLASSIC", description: "Bounce the ball and clear every brick.", hint: "Move with A/D or ←/→. On a phone, drag across the game." },
  { id: "simon", name: "Simon", emoji: "🎨", category: "MEMORY CHALLENGE", description: "Watch the color sequence, then repeat it.", hint: "Each round adds one more color to the sequence." },
  { id: "whack", name: "Whack-a-Mole", emoji: "🔨", category: "QUICK REFLEXES", description: "Tap the mole before it pops back underground.", hint: "You have 30 seconds. Tap as many moles as you can!" },
  { id: "connectfour", name: "Connect Four", emoji: "🔴", category: "TWO-PLAYER FAVORITE", description: "Drop four checkers in a row to win.", hint: "Take turns dropping checkers into a column. Red goes first." },
  { id: "flappy", name: "Flappy Bird", emoji: "🐤", category: "ARCADE CHALLENGE", description: "Flap through the pipes and see how far you get.", hint: "Press Space, ↑, or tap the game to flap." },
  { id: "rps", name: "Rock Paper Scissors", emoji: "✊", category: "QUICK CLASSIC", description: "Pick your move and challenge the computer.", hint: "First to 3 points wins. Rock beats scissors, scissors beat paper, paper beats rock." }
];

const grid = document.querySelector("#game-grid");
const intro = document.querySelector("#intro");
const playScreen = document.querySelector("#play-screen");
const creatorScreen = document.querySelector("#creator-screen");
const creatorContent = document.querySelector("#creator-content");
const area = document.querySelector("#game-area");
const status = document.querySelector("#game-status");
const hint = document.querySelector("#game-hint");
let currentGame = null;
let cleanupGame = () => {};
let cleanupCreator = () => {};

for (const game of games) {
  const button = document.createElement("button");
  button.className = "game-card";
  button.type = "button";
  button.innerHTML = `<span class="card-arrow" aria-hidden="true">↗</span><span class="game-emoji" aria-hidden="true">${game.emoji}</span><h2>${game.name}</h2><p>${game.description}</p>`;
  button.addEventListener("click", () => openGame(game.id));
  grid.append(button);
}
renderPublishedGames();

document.querySelector("#back-button").addEventListener("click", showMenu);
document.querySelector("#reset-button").addEventListener("click", () => openGame(currentGame));
document.querySelector("#create-entry").addEventListener("click", startCreator);

function openGame(id) {
  if (!id) return;
  cleanupGame();
  cleanupGame = () => {};
  cleanupCreator();
  cleanupCreator = () => {};
  currentGame = id;
  const game = games.find((item) => item.id === id);
  document.querySelector("#game-title").textContent = game.name;
  document.querySelector("#game-category").textContent = game.category;
  hint.textContent = game.hint;
  status.textContent = "";
  area.replaceChildren();
  intro.hidden = true;
  playScreen.hidden = false;
  creatorScreen.hidden = true;
  const launch = {
    snake: makeSnake, tictactoe: makeTicTacToe, memory: makeMemory, pong: makePong,
    "2048": make2048, minesweeper: makeMinesweeper, breakout: makeBreakout,
    simon: makeSimon, whack: makeWhack, connectfour: makeConnectFour,
    flappy: makeFlappy, rps: makeRockPaperScissors
  }[id];
  if (launch) cleanupGame = launch() || (() => {});
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function showMenu() {
  cleanupGame();
  cleanupGame = () => {};
  cleanupCreator();
  cleanupCreator = () => {};
  currentGame = null;
  playScreen.hidden = true;
  intro.hidden = false;
  creatorScreen.hidden = true;
  area.replaceChildren();
}

function setStatus(message) { status.textContent = message; }
function button(text, className, onClick) {
  const el = document.createElement("button");
  el.type = "button";
  el.className = className;
  el.textContent = text;
  el.addEventListener("click", onClick);
  return el;
}
function mobileControls(labels, actions) {
  const controls = document.createElement("div");
  controls.className = "mobile-controls";
  labels.forEach((label, index) => controls.append(button(label, "", actions[index])));
  area.append(controls);
}

function makeTicTacToe() {
  let board = Array(9).fill("");
  let turn = "X";
  let done = false;
  const container = document.createElement("div");
  container.className = "ttt-board";
  const cells = board.map((_, i) => {
    const cell = button("", "ttt-cell", () => {
      if (done || board[i]) return;
      board[i] = turn;
      cell.textContent = turn;
      cell.setAttribute("aria-label", `${turn}, square ${i + 1}`);
      cell.disabled = true;
      const line = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]].find(([a,b,c]) => board[a] && board[a] === board[b] && board[b] === board[c]);
      if (line) { done = true; setStatus(`${turn} wins! Nice one.`); line.forEach((n) => cells[n].classList.add("matched")); }
      else if (board.every(Boolean)) { done = true; setStatus("It's a draw!"); }
      else { turn = turn === "X" ? "O" : "X"; setStatus(`${turn}'s turn`); }
    });
    cell.setAttribute("aria-label", `Square ${i + 1}`);
    container.append(cell);
    return cell;
  });
  area.append(container);
  setStatus("X's turn");
}

function makeMemory() {
  const faces = ["🍓","🚀","🐸","🌈","🍕","🐙","⭐","🎈"];
  const deck = [...faces, ...faces].sort(() => Math.random() - .5);
  let open = [], matched = 0, moves = 0, locked = false, timeout;
  const container = document.createElement("div");
  container.className = "memory-board";
  deck.forEach((face, i) => {
    const card = button("?", "memory-card", () => {
      if (locked || card.classList.contains("matched") || card.classList.contains("open")) return;
      card.textContent = face;
      card.classList.add("open");
      open.push({ card, face });
      if (open.length === 2) {
        moves++;
        if (open[0].face === open[1].face) {
          open.forEach(({ card: item }) => { item.classList.remove("open"); item.classList.add("matched"); item.disabled = true; });
          matched += 2;
          open = [];
          setStatus(matched === deck.length ? `All matched in ${moves} moves — great job!` : `${matched / 2} of 8 pairs · ${moves} moves`);
        } else {
          locked = true;
          timeout = window.setTimeout(() => {
            open.forEach(({ card: item }) => { item.textContent = "?"; item.classList.remove("open"); });
            open = [];
            locked = false;
            setStatus(`${matched / 2} of 8 pairs · ${moves} moves`);
          }, 750);
          setStatus(`${matched / 2} of 8 pairs · ${moves} moves`);
        }
      }
    });
    card.setAttribute("aria-label", `Card ${i + 1}`);
    container.append(card);
  });
  area.append(container);
  setStatus("Find the 8 pairs · 0 moves");
  return () => window.clearTimeout(timeout);
}

function makeMinesweeper() {
  const size = 9, mineCount = 10;
  const mines = new Set();
  while (mines.size < mineCount) mines.add(Math.floor(Math.random() * size * size));
  const revealed = new Set(), flags = new Set(), cells = [];
  let ended = false, flagMode = false;
  const container = document.createElement("div");
  container.className = "mine-board";
  function toggleFlag(i) {
    if (ended || revealed.has(i)) return;
    if (flags.has(i)) { flags.delete(i); cells[i].textContent = ""; cells[i].classList.remove("flagged"); }
    else { flags.add(i); cells[i].textContent = "⚑"; cells[i].classList.add("flagged"); }
    setStatus(`${revealed.size} squares cleared · ${flags.size} flags`);
  }
  const neighbors = (i) => {
    const x = i % size, y = Math.floor(i / size), result = [];
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const nx = x + dx, ny = y + dy;
      if ((dx || dy) && nx >= 0 && nx < size && ny >= 0 && ny < size) result.push(ny * size + nx);
    }
    return result;
  };
  const count = (i) => neighbors(i).filter((n) => mines.has(n)).length;
  const reveal = (i) => {
    if (ended || revealed.has(i) || flags.has(i)) return;
    if (mines.has(i)) {
      ended = true;
      mines.forEach((mine) => { cells[mine].textContent = "✹"; cells[mine].classList.add("revealed"); });
      setStatus("Boom! Hit a mine — press Restart to try again.");
      return;
    }
    const visit = [i];
    while (visit.length) {
      const n = visit.pop();
      if (revealed.has(n) || flags.has(n) || mines.has(n)) continue;
      revealed.add(n);
      const nearby = count(n);
      cells[n].textContent = nearby ? String(nearby) : "";
      cells[n].classList.add("revealed");
      if (!nearby) visit.push(...neighbors(n));
    }
    if (revealed.size === size * size - mineCount) {
      ended = true;
      setStatus("Field cleared — you found every safe square!");
    } else setStatus(`${revealed.size} squares cleared · ${flags.size} flags`);
  };
  for (let i = 0; i < size * size; i++) {
    const cell = button("", "mine-cell", () => flagMode ? toggleFlag(i) : reveal(i));
    cell.addEventListener("contextmenu", (event) => {
      event.preventDefault();
      toggleFlag(i);
    });
    cell.setAttribute("aria-label", `Square ${i + 1}`);
    cells.push(cell);
    container.append(cell);
  }
  const flagButton = button("⚑ Flag mode: off", "reset-button", () => {
    flagMode = !flagMode;
    flagButton.textContent = `⚑ Flag mode: ${flagMode ? "on" : "off"}`;
    flagButton.setAttribute("aria-pressed", String(flagMode));
  });
  flagButton.setAttribute("aria-pressed", "false");
  area.append(flagButton);
  area.append(container);
  setStatus("10 hidden mines · Turn on flag mode or right-click to flag");
}

function make2048() {
  let board = Array(16).fill(0), score = 0, ended = false;
  const container = document.createElement("div");
  container.className = "number-board";
  const cells = Array.from({ length: 16 }, () => { const el = document.createElement("div"); el.className = "number-cell"; container.append(el); return el; });
  function addTile() {
    const empty = board.map((v, i) => v ? -1 : i).filter((i) => i >= 0);
    if (empty.length) board[empty[Math.floor(Math.random() * empty.length)]] = Math.random() < .9 ? 2 : 4;
  }
  function draw() {
    board.forEach((value, i) => {
      cells[i].textContent = value ? String(value) : "";
      cells[i].className = `number-cell${value ? ` filled ${value <= 64 ? `v${value}` : "big"}` : ""}`;
    });
    if (!ended) setStatus(`Score ${score} · Join matching numbers to reach 2048`);
  }
  function move(direction) {
    if (ended) return;
    const before = board.join(",");
    for (let line = 0; line < 4; line++) {
      const indexes = Array.from({ length: 4 }, (_, n) => direction === "left" ? line * 4 + n : direction === "right" ? line * 4 + (3 - n) : direction === "up" ? n * 4 + line : (3 - n) * 4 + line);
      const values = indexes.map((i) => board[i]).filter(Boolean);
      for (let i = 0; i < values.length - 1; i++) if (values[i] === values[i + 1]) {
        values[i] *= 2; score += values[i]; values.splice(i + 1, 1);
        if (values[i] === 2048) ended = true;
      }
      while (values.length < 4) values.push(0);
      indexes.forEach((index, i) => { board[index] = values[i]; });
    }
    if (before !== board.join(",")) addTile();
    if (ended) setStatus(`You made 2048! Final score: ${score}`);
    else if (!board.some((v) => !v)) {
      let canMove = false;
      for (let i = 0; i < 16; i++) if ((i % 4 < 3 && board[i] === board[i + 1]) || (i < 12 && board[i] === board[i + 4])) canMove = true;
      if (!canMove) { ended = true; setStatus(`No moves left · Score ${score}`); }
    }
    draw();
  }
  addTile(); addTile();
  area.append(container);
  const keys = { ArrowLeft: "left", a: "left", ArrowRight: "right", d: "right", ArrowUp: "up", w: "up", ArrowDown: "down", s: "down" };
  const keyHandler = (event) => { if (keys[event.key]) { event.preventDefault(); move(keys[event.key]); } };
  window.addEventListener("keydown", keyHandler);
  let startTouch = null;
  const touchStart = (event) => { startTouch = event.changedTouches[0]; };
  const touchEnd = (event) => {
    if (!startTouch) return;
    const dx = event.changedTouches[0].clientX - startTouch.clientX, dy = event.changedTouches[0].clientY - startTouch.clientY;
    if (Math.max(Math.abs(dx), Math.abs(dy)) > 25) move(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up"));
    startTouch = null;
  };
  container.addEventListener("touchstart", touchStart, { passive: true });
  container.addEventListener("touchend", touchEnd, { passive: true });
  draw();
  return () => { window.removeEventListener("keydown", keyHandler); container.removeEventListener("touchstart", touchStart); container.removeEventListener("touchend", touchEnd); };
}

function makeSnake() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 400;
  canvas.className = "canvas-game";
  canvas.setAttribute("aria-label", "Snake game board");
  const ctx = canvas.getContext("2d"), cell = 20, cells = 20;
  let snake, direction, nextDirection, food, timer, over = false, score = 0;
  function freshFood() {
    let p;
    do { p = { x: Math.floor(Math.random() * cells), y: Math.floor(Math.random() * cells) }; } while (snake.some((s) => s.x === p.x && s.y === p.y));
    return p;
  }
  function reset() {
    snake = [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }];
    direction = nextDirection = { x: 1, y: 0 };
    food = freshFood(); score = 0; over = false; setStatus("Score 0");
    clearInterval(timer); timer = setInterval(tick, 115); draw();
  }
  function draw() {
    ctx.fillStyle = "#101a31"; ctx.fillRect(0, 0, 400, 400);
    ctx.fillStyle = "#ff758f"; ctx.beginPath(); ctx.arc(food.x * cell + 10, food.y * cell + 10, 7, 0, Math.PI * 2); ctx.fill();
    snake.forEach((part, i) => { ctx.fillStyle = i ? "#a7f36b" : "#d2ffad"; ctx.fillRect(part.x * cell + 2, part.y * cell + 2, 16, 16); });
    if (over) { ctx.fillStyle = "rgba(10,15,28,.72)"; ctx.fillRect(0, 0, 400, 400); ctx.fillStyle = "#fff"; ctx.font = "bold 28px sans-serif"; ctx.textAlign = "center"; ctx.fillText("Game over", 200, 190); ctx.font = "17px sans-serif"; ctx.fillText("Press Restart to play again", 200, 220); }
  }
  function tick() {
    direction = nextDirection;
    const head = { x: snake[0].x + direction.x, y: snake[0].y + direction.y };
    if (head.x < 0 || head.x >= cells || head.y < 0 || head.y >= cells || snake.some((part, i) => i < snake.length - 1 && part.x === head.x && part.y === head.y)) {
      over = true; clearInterval(timer); setStatus(`Game over · Score ${score}`); draw(); return;
    }
    snake.unshift(head);
    if (head.x === food.x && head.y === food.y) { score++; food = freshFood(); setStatus(`Score ${score}`); }
    else snake.pop();
    draw();
  }
  const directions = { ArrowUp: [0,-1], w: [0,-1], ArrowDown: [0,1], s: [0,1], ArrowLeft: [-1,0], a: [-1,0], ArrowRight: [1,0], d: [1,0] };
  const keyHandler = (event) => {
    const move = directions[event.key];
    if (!move) return;
    event.preventDefault();
    if (move[0] !== -direction.x || move[1] !== -direction.y) nextDirection = { x: move[0], y: move[1] };
  };
  window.addEventListener("keydown", keyHandler);
  area.append(canvas);
  mobileControls(["↑","←","↓","→"], [
    () => { if (direction.y !== 1) nextDirection = {x:0,y:-1}; },
    () => { if (direction.x !== 1) nextDirection = {x:-1,y:0}; },
    () => { if (direction.y !== -1) nextDirection = {x:0,y:1}; },
    () => { if (direction.x !== -1) nextDirection = {x:1,y:0}; }
  ]);
  reset();
  return () => { clearInterval(timer); window.removeEventListener("keydown", keyHandler); };
}

function makePong() {
  const canvas = document.createElement("canvas");
  canvas.width = 500; canvas.height = 300; canvas.className = "canvas-game";
  area.append(canvas);
  const ctx = canvas.getContext("2d");
  let player = 125, computer = 125, ballX = 250, ballY = 150, vx = 3.1, vy = 2, playerScore = 0, aiScore = 0, frame, last = 0;
  const paddleHeight = 55, paddleWidth = 9;
  function resetBall(direction) { ballX = 250; ballY = 150; vx = 3.1 * direction; vy = (Math.random() * 2 - 1) * 2.4; }
  function draw() {
    ctx.fillStyle = "#101a31"; ctx.fillRect(0,0,500,300);
    ctx.setLineDash([8, 10]); ctx.strokeStyle = "#53617e"; ctx.beginPath(); ctx.moveTo(250,0); ctx.lineTo(250,300); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = "#a7f36b"; ctx.fillRect(20,player,paddleWidth,paddleHeight); ctx.fillRect(471,computer,paddleWidth,paddleHeight);
    ctx.beginPath(); ctx.arc(ballX,ballY,7,0,Math.PI*2); ctx.fill();
    ctx.font = "bold 28px sans-serif"; ctx.fillStyle = "#dce4ff"; ctx.textAlign = "center"; ctx.fillText(playerScore,200,40); ctx.fillText(aiScore,300,40);
  }
  function animate(time) {
    if (time - last > 16) {
      last = time;
      ballX += vx; ballY += vy;
      if (ballY < 7 || ballY > 293) vy *= -1;
      if (ballX < 36 && ballX > 25 && ballY > player - 4 && ballY < player + paddleHeight + 4) { vx = Math.abs(vx) * 1.04; vy += (ballY - (player + paddleHeight/2)) * .045; }
      if (ballX > 464 && ballX < 475 && ballY > computer - 4 && ballY < computer + paddleHeight + 4) { vx = -Math.abs(vx) * 1.04; vy += (ballY - (computer + paddleHeight/2)) * .045; }
      computer += (ballY - (computer + paddleHeight/2)) * .065;
      computer = Math.max(0, Math.min(245, computer));
      if (ballX < 0) { aiScore++; resetBall(1); }
      if (ballX > 500) { playerScore++; resetBall(-1); }
      if (playerScore === 5 || aiScore === 5) { setStatus(playerScore === 5 ? "You win! Press Restart for a rematch." : "Computer wins — press Restart to try again."); draw(); return; }
      setStatus(`You ${playerScore} — ${aiScore} Computer`);
      draw();
    }
    frame = requestAnimationFrame(animate);
  }
  const keyHandler = (event) => {
    if (["ArrowUp","ArrowDown","w","s","W","S"].includes(event.key)) event.preventDefault();
    if (event.key === "ArrowUp" || event.key.toLowerCase() === "w") player = Math.max(0, player - 18);
    if (event.key === "ArrowDown" || event.key.toLowerCase() === "s") player = Math.min(245, player + 18);
  };
  const pointer = (event) => { const rect = canvas.getBoundingClientRect(); player = Math.max(0, Math.min(245, (event.clientY - rect.top) * 300 / rect.height - paddleHeight/2)); };
  window.addEventListener("keydown", keyHandler); canvas.addEventListener("pointermove", pointer);
  draw(); frame = requestAnimationFrame(animate);
  return () => { cancelAnimationFrame(frame); window.removeEventListener("keydown", keyHandler); canvas.removeEventListener("pointermove", pointer); };
}

function makeBreakout() {
  const canvas = document.createElement("canvas");
  canvas.width = 500; canvas.height = 360; canvas.className = "canvas-game";
  area.append(canvas);
  const ctx = canvas.getContext("2d");
  const cols = 8, rows = 4, bricks = Array.from({ length: rows }, () => Array(cols).fill(true));
  let paddle = 205, x = 250, y = 285, vx = 2.8, vy = -3, score = 0, frame, done = false;
  function draw() {
    ctx.fillStyle = "#101a31"; ctx.fillRect(0,0,500,360);
    const colors = ["#ff758f","#ffbd69","#a7f36b","#77c9ff"];
    bricks.forEach((row,r) => row.forEach((alive,c) => { if (alive) { ctx.fillStyle = colors[r]; ctx.fillRect(19+c*59,28+r*24,51,15); } }));
    ctx.fillStyle = "#e7eaff"; ctx.fillRect(paddle,337,90,9);
    ctx.beginPath(); ctx.arc(x,y,7,0,Math.PI*2); ctx.fill();
  }
  function animate() {
    if (done) return;
    x += vx; y += vy;
    if (x < 7 || x > 493) vx *= -1;
    if (y < 7) vy = Math.abs(vy);
    if (y > 328 && y < 344 && x > paddle - 5 && x < paddle + 95) { vy = -Math.abs(vy); vx = ((x - (paddle + 45)) / 45) * 4; }
    let won = true;
    bricks.forEach((row,r) => row.forEach((alive,c) => {
      if (!alive) return;
      won = false;
      const bx = 19+c*59, by = 28+r*24;
      if (x > bx && x < bx+51 && y > by && y < by+15 && vy < 0) { row[c] = false; vy *= -1; score++; }
    }));
    if (won) { done = true; setStatus(`You cleared the wall! Score ${score} · Restart to play again.`); draw(); return; }
    if (y > 360) { done = true; setStatus(`Ball lost · ${score} bricks cleared · Restart to try again.`); draw(); return; }
    setStatus(`${score} / ${rows*cols} bricks`);
    draw(); frame = requestAnimationFrame(animate);
  }
  const move = (event) => {
    if (event.key === "ArrowLeft" || event.key.toLowerCase() === "a") { event.preventDefault(); paddle = Math.max(0, paddle - 24); }
    if (event.key === "ArrowRight" || event.key.toLowerCase() === "d") { event.preventDefault(); paddle = Math.min(410, paddle + 24); }
  };
  const pointer = (event) => { const rect = canvas.getBoundingClientRect(); paddle = Math.max(0, Math.min(410, (event.clientX - rect.left) * 500 / rect.width - 45)); };
  window.addEventListener("keydown", move); canvas.addEventListener("pointermove", pointer);
  frame = requestAnimationFrame(animate);
  return () => { cancelAnimationFrame(frame); window.removeEventListener("keydown", move); canvas.removeEventListener("pointermove", pointer); };
}

function makeSimon() {
  const container = document.createElement("div");
  container.className = "simon-board";
  const sequence = [], pads = [], colors = ["red","green","yellow","blue"];
  let accepting = false, ended = false, step = 0, timers = [];
  function wait(ms) { return new Promise((resolve) => { const id = window.setTimeout(resolve, ms); timers.push(id); }); }
  async function showSequence() {
    accepting = false;
    setStatus(`Round ${sequence.length} · Watch the pattern`);
    await wait(450);
    for (const n of sequence) {
      pads[n].classList.add("lit"); await wait(350); pads[n].classList.remove("lit"); await wait(180);
      if (ended) return;
    }
    step = 0; accepting = true; setStatus(`Round ${sequence.length} · Your turn`);
  }
  function nextRound() { sequence.push(Math.floor(Math.random()*4)); showSequence(); }
  pads.forEach((pad, n) => {
    pad.addEventListener("click", async () => {
      if (!accepting || ended) return;
      pad.classList.add("lit"); const id = window.setTimeout(() => pad.classList.remove("lit"), 160); timers.push(id);
      if (sequence[step] !== n) { ended = true; accepting = false; setStatus(`Game over — you reached round ${sequence.length}. Press Restart to play again.`); return; }
      step++;
      if (step === sequence.length) { accepting = false; setStatus("Nice!"); await wait(550); if (!ended) nextRound(); }
    });
    container.append(pad);
  });
  area.append(container);
  nextRound();
  return () => { ended = true; timers.forEach(clearTimeout); };
}

function makeWhack() {
  const container = document.createElement("div");
  container.className = "whack-board";
  const holes = [];
  let score = 0, seconds = 30, active = -1, timer, clock, playing = true;
  function choose() {
    if (!playing) return;
    holes.forEach((hole) => { hole.classList.remove("active"); hole.textContent = "🕳️"; });
    active = Math.floor(Math.random() * holes.length);
    holes[active].textContent = "🐹"; holes[active].classList.add("active");
  }
  holes.push(...Array.from({ length: 9 }, (_, i) => {
    const hole = button("🕳️", "mole-hole", () => {
      if (!playing || i !== active) return;
      score++; setStatus(`Score ${score} · ${seconds}s left`); choose();
    });
    container.append(hole); return hole;
  }));
  area.append(container);
  function finish() { playing = false; clearInterval(timer); clearInterval(clock); holes.forEach((hole) => { hole.textContent = "🕳️"; hole.classList.remove("active"); }); setStatus(`Time's up! Final score: ${score} · Press Restart to play again.`); }
  timer = window.setInterval(choose, 850);
  clock = window.setInterval(() => { seconds--; if (seconds <= 0) finish(); else setStatus(`Score ${score} · ${seconds}s left`); }, 1000);
  choose(); setStatus(`Score 0 · ${seconds}s left`);
  return () => { clearInterval(timer); clearInterval(clock); };
}

function makeConnectFour() {
  const rows = 6, cols = 7;
  const board = Array.from({ length: rows }, () => Array(cols).fill(""));
  const wrapper = document.createElement("div");
  wrapper.className = "connect-four";
  const dropRow = document.createElement("div");
  dropRow.className = "connect-controls";
  const boardEl = document.createElement("div");
  boardEl.className = "connect-board";
  const cells = [];
  let turn = "R", done = false;
  function wins(r, c, player) {
    for (const [dr, dc] of [[0,1],[1,0],[1,1],[1,-1]]) {
      let total = 1;
      for (const sign of [-1, 1]) {
        let nr = r + dr * sign, nc = c + dc * sign;
        while (nr >= 0 && nr < rows && nc >= 0 && nc < cols && board[nr][nc] === player) {
          total++;
          nr += dr * sign;
          nc += dc * sign;
        }
      }
      if (total >= 4) return true;
    }
    return false;
  }
  function drop(col) {
    if (done) return;
    let row = rows - 1;
    while (row >= 0 && board[row][col]) row--;
    if (row < 0) return;
    board[row][col] = turn;
    const cell = cells[row][col];
    cell.classList.add(turn === "R" ? "red-checker" : "yellow-checker");
    cell.setAttribute("aria-label", `${turn === "R" ? "Red" : "Yellow"} checker`);
    if (wins(row, col, turn)) {
      done = true;
      setStatus(`${turn === "R" ? "Red" : "Yellow"} wins! Press Restart for a new game.`);
    } else if (board.every((line) => line.every(Boolean))) {
      done = true;
      setStatus("It's a draw! Press Restart to play again.");
    } else {
      turn = turn === "R" ? "Y" : "R";
      setStatus(`${turn === "R" ? "Red" : "Yellow"}'s turn`);
    }
  }
  for (let c = 0; c < cols; c++) {
    const control = button("↓", "connect-drop", () => drop(c));
    control.setAttribute("aria-label", `Drop checker in column ${c + 1}`);
    dropRow.append(control);
  }
  for (let r = 0; r < rows; r++) {
    const line = [];
    for (let c = 0; c < cols; c++) {
      const cell = document.createElement("div");
      cell.className = "connect-cell";
      cell.setAttribute("role", "img");
      cell.setAttribute("aria-label", "Empty space");
      boardEl.append(cell);
      line.push(cell);
    }
    cells.push(line);
  }
  wrapper.append(dropRow, boardEl);
  area.append(wrapper);
  setStatus("Red's turn");
}

function makeFlappy() {
  const canvas = document.createElement("canvas");
  canvas.width = 400;
  canvas.height = 500;
  canvas.className = "canvas-game flappy-canvas";
  canvas.setAttribute("aria-label", "Flappy Bird game");
  area.append(canvas);
  const ctx = canvas.getContext("2d");
  let birdY = 220, velocity = 0, pipes = [], frame = 0, score = 0, started = false, gameOver = false, animation;
  const birdX = 92, radius = 13, gap = 142, pipeWidth = 54;

  function flap() {
    if (gameOver) return;
    started = true;
    velocity = -5.2;
  }
  function draw() {
    ctx.fillStyle = "#93d9ef";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#c7f1f7";
    for (let i = 0; i < 5; i++) {
      const cloudX = (i * 112 - (frame * 0.35) % 500 + 500) % 500;
      ctx.beginPath(); ctx.arc(cloudX, 65 + (i % 2) * 55, 18, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(cloudX + 19, 70 + (i % 2) * 55, 13, 0, Math.PI * 2); ctx.fill();
    }
    pipes.forEach((pipe) => {
      ctx.fillStyle = "#4baf59";
      ctx.fillRect(pipe.x, 0, pipeWidth, pipe.top);
      ctx.fillRect(pipe.x - 4, pipe.top - 18, pipeWidth + 8, 18);
      ctx.fillRect(pipe.x, pipe.bottom, pipeWidth, canvas.height - pipe.bottom);
      ctx.fillRect(pipe.x - 4, pipe.bottom, pipeWidth + 8, 18);
    });
    ctx.fillStyle = "#d6a64c";
    ctx.fillRect(0, 478, 400, 22);
    ctx.fillStyle = "#f6d45e";
    ctx.beginPath(); ctx.arc(birdX, birdY, radius, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.beginPath(); ctx.arc(birdX + 6, birdY - 4, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#252b3a";
    ctx.beginPath(); ctx.arc(birdX + 7, birdY - 4, 1.8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#f17e47";
    ctx.beginPath(); ctx.moveTo(birdX + 10, birdY + 1); ctx.lineTo(birdX + 20, birdY + 5); ctx.lineTo(birdX + 10, birdY + 7); ctx.fill();
    ctx.fillStyle = "#18233e";
    ctx.font = "bold 28px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(String(score), 200, 46);
    if (gameOver) {
      ctx.fillStyle = "rgba(12, 22, 38, .72)";
      ctx.fillRect(0, 0, 400, 478);
      ctx.fillStyle = "#fff";
      ctx.font = "bold 27px sans-serif";
      ctx.fillText("Game over", 200, 220);
      ctx.font = "16px sans-serif";
      ctx.fillText(`Score: ${score} · Press Restart`, 200, 250);
    } else if (frame < 55) {
      ctx.fillStyle = "#18233e";
      ctx.font = "bold 16px sans-serif";
      ctx.fillText("Tap or press Space to flap!", 200, 440);
    }
  }
  function tick() {
    if (!started) {
      draw();
      animation = requestAnimationFrame(tick);
      return;
    }
    frame++;
    velocity += 0.27;
    birdY += velocity;
    if (frame % 92 === 0) {
      const top = 65 + Math.random() * 190;
      pipes.push({ x: 420, top, bottom: top + gap, counted: false });
    }
    pipes.forEach((pipe) => {
      pipe.x -= 2.5;
      if (!pipe.counted && pipe.x + pipeWidth < birdX) { pipe.counted = true; score++; }
      const withinX = birdX + radius > pipe.x && birdX - radius < pipe.x + pipeWidth;
      const inGap = birdY - radius > pipe.top && birdY + radius < pipe.bottom;
      if (withinX && !inGap) gameOver = true;
    });
    pipes = pipes.filter((pipe) => pipe.x + pipeWidth > -10);
    if (birdY - radius < 0 || birdY + radius > 478) gameOver = true;
    if (gameOver) {
      setStatus(`Game over · Score ${score} · Press Restart to try again.`);
      draw();
      return;
    }
    setStatus(`Score ${score}`);
    draw();
    animation = requestAnimationFrame(tick);
  }
  const keyHandler = (event) => {
    if (event.code === "Space" || event.key === "ArrowUp") {
      event.preventDefault();
      flap();
    }
  };
  const pointerHandler = () => flap();
  window.addEventListener("keydown", keyHandler);
  canvas.addEventListener("pointerdown", pointerHandler);
  setStatus("Tap or press Space to start");
  draw();
  animation = requestAnimationFrame(tick);
  return () => {
    cancelAnimationFrame(animation);
    window.removeEventListener("keydown", keyHandler);
    canvas.removeEventListener("pointerdown", pointerHandler);
  };
}

function makeRockPaperScissors() {
  const choices = [
    { name: "Rock", emoji: "✊" },
    { name: "Paper", emoji: "✋" },
    { name: "Scissors", emoji: "✌️" }
  ];
  let playerScore = 0, computerScore = 0, roundOver = false;
  const scoreLine = document.createElement("p");
  scoreLine.className = "rps-score";
  const result = document.createElement("p");
  result.className = "rps-result";
  const controls = document.createElement("div");
  controls.className = "rps-controls";
  function updateScore() {
    scoreLine.textContent = `You ${playerScore} — ${computerScore} Computer`;
  }
  choices.forEach((choice, playerPick) => {
    const pick = button(`${choice.emoji} ${choice.name}`, "rps-choice", () => {
      if (roundOver) return;
      const computerPick = Math.floor(Math.random() * choices.length);
      const computer = choices[computerPick];
      if (playerPick === computerPick) result.textContent = `You both picked ${choice.name}. It's a tie!`;
      else if ((playerPick - computerPick + 3) % 3 === 1) {
        playerScore++;
        result.textContent = `${choice.name} beats ${computer.name} — you win this round!`;
      } else {
        computerScore++;
        result.textContent = `${computer.name} beats ${choice.name} — computer wins this round.`;
      }
      updateScore();
      if (playerScore === 3 || computerScore === 3) {
        roundOver = true;
        result.textContent = playerScore === 3 ? "You won the match! Press Restart for a rematch." : "Computer won the match. Press Restart to try again.";
        controls.querySelectorAll("button").forEach((item) => { item.disabled = true; });
        setStatus(playerScore === 3 ? "Match won!" : "Match over");
      } else {
        setStatus("First to 3 points");
      }
    });
    controls.append(pick);
  });
  area.append(scoreLine, controls, result);
  updateScore();
  setStatus("First to 3 points");
}

const CREATIONS_KEY = "tgfe-player-games-v1";
const worldTools = [
  { id: "brick", name: "Bricks", icon: "🧱", color: "#b86f5b" },
  { id: "dirt", name: "Dirt", icon: "🟫", color: "#93633e" },
  { id: "water", name: "Water", icon: "🌊", color: "#4b9de5" },
  { id: "lava", name: "Lava", icon: "🌋", color: "#e45e42" },
  { id: "grass", name: "Grass", icon: "🌱", color: "#65a95d" },
  { id: "stone", name: "Stone", icon: "🪨", color: "#8a98a6" },
  { id: "wood", name: "Wood", icon: "🪵", color: "#a77a4f" },
  { id: "sand", name: "Sand", icon: "🏖️", color: "#d9c17b" },
  { id: "leaves", name: "Leaves", icon: "🍃", color: "#4c9a63" },
  { id: "spider", name: "Spider", icon: "🕷️", color: "#454052" },
  { id: "snake", name: "Snake", icon: "🐍", color: "#67a953" },
  { id: "eagle", name: "Eagle", icon: "🦅", color: "#8a715d" },
  { id: "chest", name: "Chest", icon: "🧰", color: "#c9924c" },
  { id: "sword", name: "Sword", icon: "⚔️", color: "#85a4ba" },
  { id: "axe", name: "Axes", icon: "🪓", color: "#ad7856" }
];
const avatarColors = [
  { name: "Red", value: "#f05252" }, { name: "Orange", value: "#f28c38" },
  { name: "Yellow", value: "#f5d547" }, { name: "Green", value: "#57ba68" },
  { name: "Blue", value: "#4588ed" }, { name: "Purple", value: "#9865df" },
  { name: "Pink", value: "#ef78b5" }, { name: "Brown", value: "#95613f" },
  { name: "Gray", value: "#8993a5" }, { name: "White", value: "#f4f4f4" },
  { name: "Black", value: "#242735" }
];
const defaultAvatar = Array(81).fill(null);
[
  [12, 13, 14, "#242735"], [21, 22, 23, "#f28c38"],
  [30, 31, 32, "#f28c38"], [39, 40, 41, "#4588ed"], [48, 49, 50, "#4588ed"],
  [57, 58, 60, "#242735"], [66, 67, 69, "#242735"]
].forEach(([index, ...colors]) => {
  for (const cell of [index, ...colors.slice(0, -1)]) defaultAvatar[cell] = colors.at(-1);
});
let creatorState = null;
let creatorTested = false;

function getPublishedGames() {
  try {
    const saved = JSON.parse(localStorage.getItem(CREATIONS_KEY) || "[]");
    return Array.isArray(saved) ? saved.filter((game) => game && typeof game.title === "string" && Array.isArray(game.world)) : [];
  } catch (_) {
    return [];
  }
}

function renderPublishedGames() {
  grid.querySelectorAll(".community-heading, .community-card").forEach((item) => item.remove());
  const published = getPublishedGames();
  if (!published.length) return;
  const label = document.createElement("li");
  label.className = "community-heading";
  label.textContent = "PLAYER-MADE GAMES · SAVED ON THIS BROWSER";
  grid.append(label);
  published.forEach((game) => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "game-card community-card";
    const emoji = document.createElement("span");
    emoji.className = "game-emoji";
    emoji.textContent = "🕹️";
    const title = document.createElement("h2");
    title.textContent = game.title;
    const description = document.createElement("p");
    description.textContent = game.description || "A game made with TGFE's builder.";
    const marker = document.createElement("span");
    marker.className = "card-arrow";
    marker.textContent = "↗";
    card.append(marker, emoji, title, description);
    card.addEventListener("click", () => openPublishedGame(game));
    grid.append(card);
  });
}

function startCreator() {
  cleanupGame();
  cleanupGame = () => {};
  cleanupCreator();
  cleanupCreator = () => {};
  creatorState = {
    world: Array(81).fill(null),
    avatar: [...defaultAvatar],
    selectedTool: "brick",
    selectedColor: avatarColors[0].value,
    title: "",
    description: ""
  };
  creatorTested = false;
  intro.hidden = true;
  playScreen.hidden = true;
  creatorScreen.hidden = false;
  renderCreatorStep(1);
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function creatorHeader(step, heading, previousLabel, nextLabel, onPrevious, onNext) {
  const header = document.createElement("div");
  header.className = "creator-top";
  const back = button(previousLabel, "creator-back", onPrevious);
  const title = document.createElement("div");
  title.className = "creator-step";
  const number = document.createElement("div");
  number.className = "eyebrow";
  number.textContent = `CREATE A GAME · STEP ${step} OF 3`;
  const headingEl = document.createElement("h1");
  headingEl.textContent = heading;
  title.append(number, headingEl);
  const next = button(nextLabel, "creator-next", onNext);
  header.append(back, title, next);
  return header;
}

function renderCreatorStep(step) {
  cleanupCreator();
  cleanupCreator = () => {};
  creatorContent.replaceChildren();
  if (step === 1) renderWorldBuilder();
  else if (step === 2) renderAvatarBuilder();
  else renderCreatorReview();
}

function makePalette(items, selectedId, onPick, className = "") {
  const palette = document.createElement("div");
  palette.className = `creator-palette ${className}`;
  for (const item of items) {
    const choice = button(item.icon ? `${item.icon} ${item.name}` : item.name, "creator-tool", () => onPick(item.id || item.value));
    if ((item.id || item.value) === selectedId) choice.classList.add("selected");
    choice.setAttribute("aria-pressed", String((item.id || item.value) === selectedId));
    palette.append(choice);
  }
  return palette;
}

function renderWorldBuilder() {
  const header = creatorHeader(1, "Build your world", "← Back to games", "Next: your player →", () => showMenu(), () => renderCreatorStep(2));
  const help = document.createElement("p");
  help.className = "creator-help";
  help.textContent = "Choose a block or character, then click any of the 81 squares. You can place the same thing as many times as you like.";
  const boardCard = document.createElement("div");
  boardCard.className = "creator-board-wrap";
  const board = document.createElement("div");
  board.className = "creator-board creator-grid--world";
  board.setAttribute("role", "grid");
  for (let i = 0; i < 81; i++) {
    const cell = button("", "creator-tile", () => {
      creatorState.world[i] = creatorState.selectedTool;
      paintWorldCell(cell, creatorState.selectedTool);
    });
    cell.setAttribute("role", "gridcell");
    cell.setAttribute("aria-label", `Square ${i + 1}, empty`);
    board.append(cell);
  }
  boardCard.append(help, board);
  const selected = worldTools.find((tool) => tool.id === creatorState.selectedTool);
  const palette = makePalette(worldTools, creatorState.selectedTool, (id) => {
    creatorState.selectedTool = id;
    renderWorldBuilder();
  }, "creator-palette--items");
  const paletteCard = document.createElement("div");
  paletteCard.className = "creator-palette-card";
  const paletteTitle = document.createElement("h2");
  paletteTitle.textContent = `Block bar · Selected: ${selected.name}`;
  paletteCard.append(paletteTitle, palette);
  const note = document.createElement("p");
  note.className = "creator-note";
  note.textContent = "Build mode: selected items stay in your bar. Place chests, creatures, weapons, and blocks wherever you like.";
  creatorContent.append(header, boardCard, paletteCard, note);
  creatorState.world.forEach((id, i) => { if (id) paintWorldCell(board.children[i], id); });
}

function paintWorldCell(cell, id) {
  const tool = worldTools.find((item) => item.id === id);
  cell.textContent = tool?.icon || "";
  cell.style.backgroundColor = tool?.color || "#71b9e8";
  cell.setAttribute("aria-label", `Square, ${tool?.name || "empty"}`);
  cell.title = tool?.name || "Empty";
}

function renderAvatarBuilder() {
  const header = creatorHeader(2, "Make your player", "← Back", "Next: game details →", () => renderCreatorStep(1), () => renderCreatorStep(3));
  const help = document.createElement("p");
  help.className = "creator-help";
  help.textContent = "Pick a color, then paint the 81 squares to make the character everyone plays as.";
  const boardCard = document.createElement("div");
  boardCard.className = "creator-board-wrap";
  const board = document.createElement("div");
  board.className = "creator-board creator-grid--avatar";
  board.setAttribute("role", "grid");
  creatorState.avatar.forEach((color, i) => {
    const cell = button("", "creator-tile", () => {
      creatorState.avatar[i] = creatorState.selectedColor;
      cell.style.backgroundColor = creatorState.selectedColor;
      cell.setAttribute("aria-label", `Pixel ${i + 1}, ${avatarColors.find((c) => c.value === creatorState.selectedColor)?.name}`);
    });
    cell.setAttribute("role", "gridcell");
    if (color) cell.style.backgroundColor = color;
    board.append(cell);
  });
  boardCard.append(help, board);
  const paletteCard = document.createElement("div");
  paletteCard.className = "creator-palette-card";
  const paletteTitle = document.createElement("h2");
  paletteTitle.textContent = `Color bar · Selected: ${avatarColors.find((c) => c.value === creatorState.selectedColor)?.name}`;
  const palette = document.createElement("div");
  palette.className = "creator-palette creator-palette--colors";
  avatarColors.forEach((color) => {
    const swatch = button("", "creator-swatch", () => {
      creatorState.selectedColor = color.value;
      renderAvatarBuilder();
    });
    swatch.setAttribute("aria-label", color.name);
    swatch.setAttribute("aria-pressed", String(creatorState.selectedColor === color.value));
    if (creatorState.selectedColor === color.value) swatch.classList.add("selected");
    const dot = document.createElement("span");
    dot.className = "swatch-dot";
    dot.style.backgroundColor = color.value;
    const label = document.createElement("span");
    label.textContent = color.name;
    swatch.append(dot, label);
    palette.append(swatch);
  });
  paletteCard.append(paletteTitle, palette);
  const note = document.createElement("p");
  note.className = "creator-note";
  note.textContent = "Color mode: choose any swatch and click the canvas to paint. Your character is saved with the game.";
  creatorContent.append(header, boardCard, paletteCard, note);
}

function appendAvatarPreview(parent, pixels, className) {
  const preview = document.createElement("div");
  preview.className = className;
  pixels.forEach((color) => {
    const pixel = document.createElement("span");
    pixel.className = "avatar-pixel";
    if (color) pixel.style.backgroundColor = color;
    preview.append(pixel);
  });
  parent.append(preview);
}

function renderCreatorReview() {
  const header = document.createElement("div");
  header.className = "creator-top";
  const title = document.createElement("div");
  title.className = "creator-step";
  const step = document.createElement("div");
  step.className = "eyebrow";
  step.textContent = "CREATE A GAME · STEP 3 OF 3";
  const heading = document.createElement("h1");
  heading.textContent = "Add the finishing touches";
  title.append(step, heading);
  const back = button("← All games", "creator-back", () => showMenu());
  header.append(title, back);
  const layout = document.createElement("div");
  layout.className = "creator-final-layout";
  const gameCard = document.createElement("div");
  gameCard.className = "creator-final-card";
  const previewTitle = document.createElement("h2");
  previewTitle.textContent = "Your game";
  const name = document.createElement("input");
  name.className = "creator-description creator-name";
  name.type = "text";
  name.maxLength = 36;
  name.placeholder = "Give your game a name";
  name.setAttribute("aria-label", "Game name");
  name.value = creatorState.title;
  name.addEventListener("input", () => { creatorState.title = name.value; });
  const miniBoard = document.createElement("div");
  miniBoard.className = "creator-mini-board";
  creatorState.world.forEach((id) => {
    const cell = document.createElement("div");
    cell.className = "creator-mini-cell";
    if (id) {
      const tool = worldTools.find((item) => item.id === id);
      cell.textContent = tool?.icon || "";
      cell.style.backgroundColor = tool?.color || "";
    }
    miniBoard.append(cell);
  });
  const description = document.createElement("textarea");
  description.className = "creator-description";
  description.maxLength = 500;
  description.placeholder = "Write a description of your game…";
  description.setAttribute("aria-label", "Game description");
  description.value = creatorState.description;
  description.addEventListener("input", () => { creatorState.description = description.value; });
  gameCard.append(previewTitle, name, miniBoard, description);
  const playerCard = document.createElement("div");
  playerCard.className = "creator-final-card";
  const playerTitle = document.createElement("h2");
  playerTitle.textContent = "Player everyone uses";
  playerCard.append(playerTitle);
  appendAvatarPreview(playerCard, creatorState.avatar, "creator-avatar-preview");
  const playerHint = document.createElement("p");
  playerHint.className = "creator-help";
  playerHint.textContent = "This is the character that moves around your world in the game.";
  playerCard.append(playerHint);
  const message = document.createElement("p");
  message.className = "creator-message";
  message.setAttribute("aria-live", "polite");
  const action = button(creatorTested ? "Publish" : "Test game", creatorTested ? "creator-publish" : "creator-test", () => {
    creatorState.title = name.value.trim();
    creatorState.description = description.value.trim();
    if (!creatorState.title) { message.textContent = "Add a name for your game first."; name.focus(); return; }
    if (!creatorState.description) { message.textContent = "Add a short description first."; description.focus(); return; }
    if (!creatorTested) {
      creatorTested = true;
      renderCreatorTest();
    } else {
      publishCreation(message);
    }
  });
  header.insertBefore(action, title);
  layout.append(gameCard, playerCard);
  const notice = document.createElement("p");
  notice.className = "creator-note";
  notice.textContent = "Publish saves your game in this browser’s TGFE gallery. This site does not yet have online community storage, so other devices cannot see it.";
  creatorContent.append(header, layout, message, notice);
}

function renderCreatorTest() {
  cleanupCreator();
  cleanupCreator = () => {};
  creatorContent.replaceChildren();
  const header = document.createElement("div");
  header.className = "creator-top";
  const title = document.createElement("div");
  title.className = "creator-step";
  const eyebrow = document.createElement("div");
  eyebrow.className = "eyebrow";
  eyebrow.textContent = "TEST YOUR GAME";
  const heading = document.createElement("h1");
  heading.textContent = creatorState.title || "Untitled game";
  title.append(eyebrow, heading);
  const done = button("Done ✓", "creator-done", () => {
    cleanupCreator();
    cleanupCreator = () => {};
    renderCreatorStep(3);
  });
  header.append(title, done);
  const testLayout = document.createElement("div");
  testLayout.className = "creator-test-layout";
  const testCard = document.createElement("div");
  testCard.className = "creator-test-card";
  const board = document.createElement("div");
  board.className = "creator-test-container";
  const side = document.createElement("div");
  side.className = "creator-test-card";
  const instructions = document.createElement("p");
  instructions.className = "creator-test-help";
  instructions.textContent = "Move with the arrow keys or WASD. Press E beside a chest to open it. Avoid lava and watch out for creatures!";
  const avatar = document.createElement("div");
  appendAvatarPreview(avatar, creatorState.avatar, "creator-test-avatar");
  const message = document.createElement("p");
  message.className = "creator-message";
  message.setAttribute("aria-live", "polite");
  side.append(instructions, avatar, message);
  testCard.append(board);
  testLayout.append(testCard, side);
  creatorContent.append(header, testLayout);
  cleanupCreator = runWorldPlay(board, creatorState, (text) => { message.textContent = text; });
}

function runWorldPlay(container, game, report) {
  const world = [...game.world];
  const board = document.createElement("div");
  board.className = "creator-test-board";
  let player = { x: 4, y: 4 };
  let health = 3;
  let weapon = "";
  let ended = false;
  let statusText = "Explore your world · ❤️❤️❤️";
  const cells = [];

  function draw() {
    board.replaceChildren();
    for (let i = 0; i < 81; i++) {
      const cell = document.createElement("div");
      cell.className = "creator-play-cell";
      const id = world[i];
      if (id) {
        const tool = worldTools.find((item) => item.id === id);
        if (tool) { cell.textContent = tool.icon; cell.style.backgroundColor = tool.color; }
      }
      if (player.y * 9 + player.x === i) {
        cell.replaceChildren();
        const marker = document.createElement("span");
        marker.className = "player-pixel-marker";
        const pixelScale = [12,13,14,21,22,23,30,31,32].map((n) => game.avatar[n]);
        pixelScale.forEach((color) => {
          const pixel = document.createElement("span");
          if (color) pixel.style.backgroundColor = color;
          marker.append(pixel);
        });
        cell.append(marker);
        cell.classList.add("player-on-tile");
      }
      board.append(cell);
      cells[i] = cell;
    }
    report(`${statusText} · ${weapon ? `Weapon: ${weapon}` : "No weapon"}`);
  }

  function move(dx, dy) {
    if (ended) return;
    const x = player.x + dx, y = player.y + dy;
    if (x < 0 || x >= 9 || y < 0 || y >= 9) return;
    const next = y * 9 + x;
    const obstacle = world[next];
    if (obstacle === "spider" || obstacle === "snake" || obstacle === "eagle") {
      if (weapon) {
        world[next] = null;
        statusText = `You defeated the ${obstacle}!`;
      } else {
        health--;
        statusText = `The ${obstacle} attacked! ${"❤️".repeat(Math.max(0, health))}`;
        if (health <= 0) { ended = true; statusText = "You were defeated. Press Done to keep editing."; draw(); return; }
        draw();
        return;
      }
    } else if (obstacle === "lava") {
      health--;
      statusText = `Ouch, lava! ${"❤️".repeat(Math.max(0, health))}`;
      if (health <= 0) { ended = true; statusText = "You fell in the lava. Press Done to keep editing."; draw(); return; }
    } else if (obstacle === "sword" || obstacle === "axe") {
      weapon = obstacle === "sword" ? "Sword" : "Axe";
      world[next] = null;
      statusText = `You picked up a ${weapon.toLowerCase()}!`;
    } else {
      statusText = "Exploring your game";
    }
    player = { x, y };
    draw();
  }

  function openChest() {
    if (ended) return;
    const i = player.y * 9 + player.x;
    if (world[i] !== "chest") { statusText = "Stand on a chest, then press E to open it."; report(statusText); return; }
    world[i] = null;
    weapon = "Sword";
    statusText = "Chest opened! You found a sword.";
    draw();
  }
  function onKey(event) {
    const key = event.key.toLowerCase();
    const moves = { arrowup: [0,-1], w: [0,-1], arrowdown: [0,1], s: [0,1], arrowleft: [-1,0], a: [-1,0], arrowright: [1,0], d: [1,0] };
    if (moves[key]) { event.preventDefault(); move(...moves[key]); }
    else if (key === "e") { event.preventDefault(); openChest(); }
  }
  window.addEventListener("keydown", onKey);
  container.append(board);
  const controls = document.createElement("div");
  controls.className = "mobile-controls";
  [["↑",0,-1],["←",-1,0],["↓",0,1],["→",1,0]].forEach(([label, dx, dy]) => {
    controls.append(button(label, "", () => move(dx, dy)));
  });
  container.append(controls);
  draw();
  return () => window.removeEventListener("keydown", onKey);
}

function publishCreation(message) {
  const game = {
    id: `player-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title: creatorState.title.slice(0, 36),
    description: creatorState.description.slice(0, 500),
    world: [...creatorState.world],
    avatar: [...creatorState.avatar],
    createdAt: Date.now()
  };
  try {
    const published = getPublishedGames();
    published.unshift(game);
    localStorage.setItem(CREATIONS_KEY, JSON.stringify(published.slice(0, 30)));
    renderPublishedGames();
    cleanupCreator();
    cleanupCreator = () => {};
    creatorScreen.hidden = true;
    intro.hidden = false;
    playScreen.hidden = true;
    creatorState = null;
    currentGame = null;
    window.scrollTo({ top: 0, behavior: "smooth" });
  } catch (_) {
    message.textContent = "Could not save this game. Check available browser storage and try again.";
  }
}

function openPublishedGame(game) {
  cleanupGame();
  cleanupGame = () => {};
  cleanupCreator();
  cleanupCreator = () => {};
  creatorScreen.hidden = true;
  intro.hidden = true;
  playScreen.hidden = false;
  currentGame = "published";
  document.querySelector("#game-title").textContent = game.title;
  document.querySelector("#game-category").textContent = "PLAYER-MADE GAME";
  hint.textContent = "Use arrow keys or WASD to move. Stand on a chest and press E to open it. Press Back when you are done.";
  area.replaceChildren();
  const board = document.createElement("div");
  board.className = "published-play-wrap";
  const world = { ...game, avatar: Array.isArray(game.avatar) ? game.avatar : defaultAvatar };
  cleanupGame = runWorldPlay(board, world, setStatus);
  area.append(board);
  window.scrollTo({ top: 0, behavior: "smooth" });
}
