(() => {
  "use strict";

  const SIZE = 20;
  const STEP = 30;
  const BEST_KEY = "playroom-snake-best";
  const canvas = document.getElementById("game-board");
  const ctx = canvas.getContext("2d");
  const scoreElement = document.getElementById("score");
  const bestElement = document.getElementById("best");
  const overlay = document.getElementById("overlay");
  const overlayIcon = document.getElementById("overlay-icon");
  const overlayTitle = document.getElementById("overlay-title");
  const overlayCopy = document.getElementById("overlay-copy");
  const overlayButton = document.getElementById("overlay-button");
  const startButton = document.getElementById("start-button");
  const message = document.getElementById("game-message");
  const storage = window.PlayroomStorage;
  const achievementDefinitions = [
    { id: "first-fruit", title: "First Bite", description: "Collect your first fruit.", target: 1 },
    { id: "snack-time", title: "Snack Time", description: "Collect 10 fruits in one run.", target: 10 },
    { id: "long-snake", title: "Long Snake", description: "Reach a snake length of 20.", target: 20 },
    { id: "high-score", title: "High Scorer", description: "Score 25 points in one run.", target: 25 },
    { id: "snake-master", title: "Snake Master", description: "Score 50 points in one run.", target: 50 }
  ];

  let snake = [];
  let direction = "right";
  let nextDirection = "right";
  let food = { x: 14, y: 10 };
  let score = 0;
  let best = readBest();
  let state = "ready";
  let timer = null;
  let runFoods = 0;
  let gamesPlayed = 0;

  if (storage) storage.defineAchievements("snake", achievementDefinitions);

  function readBest() {
    try { return Number(localStorage.getItem(BEST_KEY)) || 0; }
    catch { return 0; }
  }

  function saveBest() {
    if (score <= best) return;
    best = score;
    try { localStorage.setItem(BEST_KEY, String(best)); } catch { /* Storage may be unavailable. */ }
  }

  function setMessage(kicker, text) {
    message.replaceChildren();
    const label = document.createElement("span");
    label.className = "message-kicker";
    label.textContent = kicker;
    const paragraph = document.createElement("p");
    paragraph.textContent = text;
    message.append(label, paragraph);
  }

  function updateHud() {
    scoreElement.textContent = String(score);
    bestElement.textContent = String(best);
    startButton.querySelector("span").textContent = state === "running" ? "Pause" : state === "paused" ? "Resume" : state === "over" ? "Play again" : "Start game";
    startButton.firstChild.textContent = state === "running" ? "Ⅱ " : "▶ ";
  }

  function showOverlay(icon, title, copy, buttonText) {
    overlayIcon.textContent = icon;
    overlayTitle.textContent = title;
    overlayCopy.textContent = copy;
    overlayButton.textContent = buttonText;
    overlay.hidden = false;
  }

  function hideOverlay() { overlay.hidden = true; }

  function randomFood() {
    const free = [];
    for (let y = 0; y < SIZE; y += 1) {
      for (let x = 0; x < SIZE; x += 1) {
        if (!snake.some(part => part.x === x && part.y === y)) free.push({ x, y });
      }
    }
    return free.length ? free[Math.floor(Math.random() * free.length)] : null;
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#080f0a";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = "rgba(184,255,57,.055)";
    ctx.lineWidth = 1;
    for (let i = 0; i <= SIZE; i += 1) {
      const pos = i * STEP + .5;
      ctx.beginPath(); ctx.moveTo(pos, 0); ctx.lineTo(pos, canvas.height); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, pos); ctx.lineTo(canvas.width, pos); ctx.stroke();
    }

    if (food) {
      const cx = food.x * STEP + STEP / 2;
      const cy = food.y * STEP + STEP / 2;
      ctx.shadowColor = "#b8ff39";
      ctx.shadowBlur = 19;
      ctx.fillStyle = "#d4ff80";
      ctx.beginPath(); ctx.arc(cx, cy, 8, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#8fce3c";
      ctx.beginPath(); ctx.arc(cx - 2, cy - 2, 3, 0, Math.PI * 2); ctx.fill();
    }

    snake.forEach((part, index) => {
      const inset = index === 0 ? 3 : 4;
      const radius = index === 0 ? 8 : 7;
      const x = part.x * STEP + inset;
      const y = part.y * STEP + inset;
      const dimension = STEP - inset * 2;
      ctx.fillStyle = index === 0 ? "#d1ff78" : index % 2 ? "#9be52e" : "#80c92d";
      ctx.shadowColor = index === 0 ? "rgba(184,255,57,.55)" : "transparent";
      ctx.shadowBlur = index === 0 ? 12 : 0;
      roundedRect(ctx, x, y, dimension, dimension, radius);
      ctx.fill();
      ctx.shadowBlur = 0;
      if (index === 0) drawEyes(part);
    });
  }

  function roundedRect(context, x, y, width, height, radius) {
    context.beginPath();
    context.roundRect(x, y, width, height, radius);
    context.fill();
  }

  function drawEyes(head) {
    const cx = head.x * STEP + STEP / 2;
    const cy = head.y * STEP + STEP / 2;
    const eyeOffsets = direction === "right" || direction === "left"
      ? [{ x: 0, y: -5 }, { x: 0, y: 5 }]
      : [{ x: -5, y: 0 }, { x: 5, y: 0 }];
    ctx.fillStyle = "#17220d";
    eyeOffsets.forEach(offset => {
      const along = direction === "right" ? 4 : direction === "left" ? -4 : 0;
      const across = direction === "down" ? 4 : direction === "up" ? -4 : 0;
      ctx.beginPath();
      ctx.arc(cx + along + offset.x, cy + across + offset.y, 2, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function setDirection(value) {
    if (state === "ready" || state === "over") {
      if (state === "ready") startGame();
      else startGame();
    }
    if (state !== "running") return;
    const opposite = { up: "down", down: "up", left: "right", right: "left" };
    if (value !== opposite[direction]) nextDirection = value;
  }

  function tick() {
    direction = nextDirection;
    const vector = {
      up: { x: 0, y: -1 }, down: { x: 0, y: 1 },
      left: { x: -1, y: 0 }, right: { x: 1, y: 0 }
    }[direction];
    const head = { x: snake[0].x + vector.x, y: snake[0].y + vector.y };
    const eating = food && head.x === food.x && head.y === food.y;
    const bodyToCheck = eating ? snake : snake.slice(0, -1);
    const hitWall = head.x < 0 || head.x >= SIZE || head.y < 0 || head.y >= SIZE;
    const hitSelf = bodyToCheck.some(part => part.x === head.x && part.y === head.y);

    if (hitWall || hitSelf) {
      endGame();
      return;
    }

    snake.unshift(head);
    if (eating) {
      score += 1;
      runFoods += 1;
      saveBest();
      food = randomFood();
      updateProgress();
      if (!food) {
        endGame(true);
        return;
      }
      setMessage("NICE BITE", "Fruit collected. Keep going and try to beat your record.");
      if (score > 0 && score % 5 === 0) {
        clearInterval(timer);
        timer = setInterval(tick, Math.max(65, 145 - score * 2));
      }
    } else {
      snake.pop();
    }
    updateHud();
    draw();
  }

  function updateProgress() {
    if (!storage) return;
    storage.updateAchievementProgress("snake", "first-fruit", 1);
    storage.updateAchievementProgress("snake", "snack-time", runFoods);
    storage.updateAchievementProgress("snake", "long-snake", snake.length);
    storage.updateAchievementProgress("snake", "high-score", score);
    storage.updateAchievementProgress("snake", "snake-master", score);
    const previous = storage.getStats("snake");
    storage.saveStats("snake", {
      ...previous,
      bestScore: Math.max(previous.bestScore || 0, score),
      highestSnakeLength: Math.max(previous.highestSnakeLength || 0, snake.length),
      totalFruit: (previous.totalFruit || 0) + 1
    });
  }

  function startGame() {
    clearInterval(timer);
    snake = [{ x: 8, y: 10 }, { x: 7, y: 10 }, { x: 6, y: 10 }];
    direction = "right";
    nextDirection = "right";
    score = 0;
    runFoods = 0;
    food = randomFood();
    state = "running";
    hideOverlay();
    setMessage("IN MOTION", "Collect the fruit, grow longer, and avoid the edges.");
    timer = setInterval(tick, 145);
    updateHud();
    draw();
  }

  function pauseGame() {
    if (state === "running") {
      clearInterval(timer);
      state = "paused";
      showOverlay("Ⅱ", "Game paused", "Take a breath. Your snake is waiting.", "Resume");
      setMessage("PAUSED", "Press resume or Space to continue.");
    } else if (state === "paused") {
      state = "running";
      hideOverlay();
      setMessage("IN MOTION", "Collect the fruit, grow longer, and avoid the edges.");
      timer = setInterval(tick, Math.max(65, 145 - score * 2));
    }
    updateHud();
  }

  function endGame(completed = false) {
    clearInterval(timer);
    state = "over";
    saveBest();
    updateHud();
    const previous = storage ? storage.getStats("snake") : {};
    if (storage) storage.saveStats("snake", {
      ...previous,
      gamesPlayed: (previous.gamesPlayed || 0) + 1,
      bestScore: Math.max(previous.bestScore || 0, score),
      lastScore: score
    });
    showOverlay(completed ? "✦" : "×", completed ? "Perfect run!" : "Game over", completed ? `You filled the board with a score of ${score}.` : `Final score: ${score}. Ready for one more run?`, "Play again");
    setMessage(completed ? "BOARD CLEARED" : "RUN COMPLETE", `You collected ${runFoods} fruit${runFoods === 1 ? "" : "s"}. Best: ${best}.`);
  }

  function toggleGame() {
    if (state === "running" || state === "paused") pauseGame();
    else startGame();
  }

  document.addEventListener("keydown", event => {
    const keys = {
      ArrowUp: "up", w: "up", W: "up",
      ArrowDown: "down", s: "down", S: "down",
      ArrowLeft: "left", a: "left", A: "left",
      ArrowRight: "right", d: "right", D: "right"
    };
    if (keys[event.key]) {
      event.preventDefault();
      setDirection(keys[event.key]);
    } else if (event.code === "Space") {
      event.preventDefault();
      toggleGame();
    }
  });

  document.querySelectorAll("[data-direction]").forEach(button => {
    button.addEventListener("click", () => setDirection(button.dataset.direction));
  });
  startButton.addEventListener("click", toggleGame);
  overlayButton.addEventListener("click", () => {
    if (state === "paused") pauseGame();
    else startGame();
  });

  let touchStart = null;
  canvas.addEventListener("pointerdown", event => {
    touchStart = { x: event.clientX, y: event.clientY };
  });
  canvas.addEventListener("pointerup", event => {
    if (!touchStart) return;
    const dx = event.clientX - touchStart.x;
    const dy = event.clientY - touchStart.y;
    touchStart = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return;
    setDirection(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up"));
  });
  canvas.addEventListener("pointercancel", () => { touchStart = null; });

  snake = [{ x: 8, y: 10 }, { x: 7, y: 10 }, { x: 6, y: 10 }];
  food = randomFood();
  updateHud();
  draw();
  showOverlay("✳", "Ready to play?", "Press start or use the arrow keys.", "Start game");
})();
