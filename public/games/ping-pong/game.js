(() => {
  "use strict";

  const WIDTH = 900;
  const HEIGHT = 560;
  const PADDLE_WIDTH = 14;
  const PADDLE_HEIGHT = 112;
  const BALL_RADIUS = 10;
  const TARGET_SCORE = 7;
  const canvas = document.getElementById("game-board");
  const ctx = canvas.getContext("2d");
  const playerScoreElement = document.getElementById("player-score");
  const cpuScoreElement = document.getElementById("cpu-score");
  const overlay = document.getElementById("overlay");
  const overlayIcon = document.getElementById("overlay-icon");
  const overlayTitle = document.getElementById("overlay-title");
  const overlayCopy = document.getElementById("overlay-copy");
  const overlayButton = document.getElementById("overlay-button");
  const startButton = document.getElementById("start-button");
  const message = document.getElementById("game-message");
  const storage = window.PlayroomStorage;

  const achievements = [
    { id: "first-point", title: "On the Board", description: "Score your first point.", target: 1 },
    { id: "three-point-run", title: "Getting Warm", description: "Win a match with at least 3 points.", target: 3 },
    { id: "clean-match", title: "Shutout", description: "Win a match without conceding a point.", target: 1 },
    { id: "five-matches", title: "Regular Player", description: "Play 5 matches.", target: 5 }
  ];

  let playerScore = 0;
  let cpuScore = 0;
  let playerY = (HEIGHT - PADDLE_HEIGHT) / 2;
  let cpuY = playerY;
  let ball = { x: WIDTH / 2, y: HEIGHT / 2, vx: 0, vy: 0 };
  let state = "ready";
  let frameId = 0;
  let lastFrame = 0;
  let countdownTimer = 0;
  let countdownGoTimer = 0;
  let countdownValue = 3;
  let pointPause = 0;
  let playerMove = 0;
  let cpuSpeed = 360;
  let matchesPlayed = 0;
  let pausedDuringCountdown = false;

  if (storage) storage.defineAchievements("ping-pong", achievements);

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
    playerScoreElement.textContent = String(playerScore);
    cpuScoreElement.textContent = String(cpuScore);
    const label = state === "running" || state === "countdown" ? "Pause" : state === "paused" ? "Resume" : state === "over" ? "Play again" : "Start match";
    startButton.querySelector("span").textContent = label;
    startButton.firstChild.textContent = state === "running" || state === "countdown" ? "Ⅱ " : "▶ ";
  }

  function showOverlay(icon, title, copy, buttonText) {
    overlayIcon.textContent = icon;
    overlayTitle.textContent = title;
    overlayCopy.textContent = copy;
    overlayButton.textContent = buttonText;
    overlayButton.hidden = false;
    overlay.hidden = false;
  }

  function hideOverlay() {
    overlay.hidden = true;
  }

  function resetBall(direction = Math.random() < 0.5 ? -1 : 1) {
    ball = {
      x: WIDTH / 2,
      y: HEIGHT / 2,
      vx: direction * 410,
      vy: (Math.random() * 260 - 130)
    };
  }

  function roundedRect(x, y, width, height, radius) {
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, radius);
    ctx.fill();
  }

  function draw() {
    ctx.clearRect(0, 0, WIDTH, HEIGHT);
    ctx.fillStyle = "#0b6844";
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    ctx.fillStyle = "rgba(0,0,0,.12)";
    ctx.fillRect(0, 0, WIDTH, 16);
    ctx.fillRect(0, HEIGHT - 16, WIDTH, 16);

    ctx.strokeStyle = "rgba(238,255,242,.78)";
    ctx.lineWidth = 3;
    ctx.strokeRect(22, 22, WIDTH - 44, HEIGHT - 44);

    ctx.save();
    ctx.setLineDash([12, 12]);
    ctx.strokeStyle = "rgba(238,255,242,.58)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(WIDTH / 2, 22);
    ctx.lineTo(WIDTH / 2, HEIGHT - 22);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = "rgba(4,42,27,.35)";
    roundedRect(22, playerY + 5, PADDLE_WIDTH, PADDLE_HEIGHT, 7);
    roundedRect(WIDTH - 22 - PADDLE_WIDTH, cpuY + 5, PADDLE_WIDTH, PADDLE_HEIGHT, 7);

    ctx.shadowColor = "rgba(0,0,0,.24)";
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 5;
    ctx.fillStyle = "#f2f5e9";
    roundedRect(22, playerY, PADDLE_WIDTH, PADDLE_HEIGHT, 7);
    roundedRect(WIDTH - 22 - PADDLE_WIDTH, cpuY, PADDLE_WIDTH, PADDLE_HEIGHT, 7);
    ctx.shadowColor = "transparent";
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;

    ctx.fillStyle = "rgba(255,255,255,.08)";
    ctx.beginPath();
    ctx.arc(WIDTH / 2, HEIGHT / 2, 82, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.shadowColor = "rgba(255,255,255,.8)";
    ctx.shadowBlur = 18;
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, BALL_RADIUS, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  }

  function clampPaddle(y) {
    return Math.max(22, Math.min(HEIGHT - 22 - PADDLE_HEIGHT, y));
  }

  function movePlayer(delta) {
    playerY = clampPaddle(playerY + delta);
    draw();
  }

  function scorePoint(winner) {
    if (winner === "player") playerScore += 1;
    else cpuScore += 1;
    updateHud();

    if (storage && winner === "player") {
      storage.updateAchievementProgress("ping-pong", "first-point", 1);
    }

    const won = playerScore >= TARGET_SCORE || cpuScore >= TARGET_SCORE;
    if (won) {
      finishMatch(playerScore > cpuScore);
      return;
    }

    state = "point";
    pointPause = 0.85;
    resetBall(winner === "player" ? 1 : -1);
    setMessage(winner === "player" ? "POINT FOR YOU" : "CPU SCORES", "The next serve is coming up.");
  }

  function update(delta) {
    if (state !== "running") return;

    const target = ball.y - PADDLE_HEIGHT / 2;
    const cpuDelta = target - cpuY;
    const maxStep = cpuSpeed * delta;
    cpuY = clampPaddle(cpuY + Math.max(-maxStep, Math.min(maxStep, cpuDelta)));

    if (playerMove !== 0) playerY = clampPaddle(playerY + playerMove * 470 * delta);

    if (state === "point") {
      pointPause -= delta;
      if (pointPause <= 0) state = "running";
      return;
    }

    ball.x += ball.vx * delta;
    ball.y += ball.vy * delta;

    if (ball.y - BALL_RADIUS <= 22) {
      ball.y = 22 + BALL_RADIUS;
      ball.vy = Math.abs(ball.vy);
    } else if (ball.y + BALL_RADIUS >= HEIGHT - 22) {
      ball.y = HEIGHT - 22 - BALL_RADIUS;
      ball.vy = -Math.abs(ball.vy);
    }

    const playerFace = 22 + PADDLE_WIDTH;
    if (ball.vx < 0 && ball.x - BALL_RADIUS <= playerFace && ball.x > 22 &&
        ball.y >= playerY - BALL_RADIUS && ball.y <= playerY + PADDLE_HEIGHT + BALL_RADIUS) {
      const offset = (ball.y - (playerY + PADDLE_HEIGHT / 2)) / (PADDLE_HEIGHT / 2);
      ball.x = playerFace + BALL_RADIUS;
      ball.vx = Math.min(760, Math.abs(ball.vx) * 1.045);
      ball.vy = offset * 430;
    }

    const cpuFace = WIDTH - 22 - PADDLE_WIDTH;
    if (ball.vx > 0 && ball.x + BALL_RADIUS >= cpuFace && ball.x < WIDTH - 22 &&
        ball.y >= cpuY - BALL_RADIUS && ball.y <= cpuY + PADDLE_HEIGHT + BALL_RADIUS) {
      const offset = (ball.y - (cpuY + PADDLE_HEIGHT / 2)) / (PADDLE_HEIGHT / 2);
      ball.x = cpuFace - BALL_RADIUS;
      ball.vx = -Math.min(760, Math.abs(ball.vx) * 1.035);
      ball.vy = offset * 390;
    }

    if (ball.x + BALL_RADIUS < 0) scorePoint("cpu");
    else if (ball.x - BALL_RADIUS > WIDTH) scorePoint("player");
  }

  function loop(timestamp) {
    if (state !== "running" && state !== "point") {
      frameId = 0;
      return;
    }

    const elapsed = lastFrame ? (timestamp - lastFrame) / 1000 : 0;
    const delta = Math.min(elapsed, 0.032);
    lastFrame = timestamp;
    update(delta);
    draw();
    frameId = requestAnimationFrame(loop);
  }

  function ensureLoop() {
    if (!frameId) {
      lastFrame = 0;
      frameId = requestAnimationFrame(loop);
    }
  }

  function startMatch() {
    cancelAnimationFrame(frameId);
    clearInterval(countdownTimer);
    clearTimeout(countdownGoTimer);
    frameId = 0;
    playerScore = 0;
    cpuScore = 0;
    playerY = (HEIGHT - PADDLE_HEIGHT) / 2;
    cpuY = playerY;
    playerMove = 0;
    countdownValue = 3;
    ball = { x: WIDTH / 2, y: HEIGHT / 2, vx: 0, vy: 0 };
    state = "countdown";
    setMessage("GET READY", "The match begins in 3 seconds. Get your paddle in position.");
    updateHud();
    draw();
    beginCountdown();
  }

  function beginCountdown() {
    state = "countdown";
    overlayButton.hidden = true;
    showOverlay(String(countdownValue), "Get ready!", "The match is about to begin.", "");
    overlayButton.hidden = true;
    updateHud();
    countdownTimer = window.setInterval(() => {
      countdownValue -= 1;
      if (countdownValue > 0) {
        overlayIcon.textContent = String(countdownValue);
        return;
      }
      clearInterval(countdownTimer);
      countdownTimer = 0;
      overlayIcon.textContent = "GO!";
      overlayTitle.textContent = "Play!";
      overlayCopy.textContent = "Good luck!";
      countdownGoTimer = window.setTimeout(() => {
        countdownGoTimer = 0;
        state = "running";
        resetBall();
        hideOverlay();
        setMessage("MATCH ON", "Return the ball. Send it wide to make the CPU move.");
        updateHud();
        ensureLoop();
      }, 450);
    }, 1000);
  }

  function pauseMatch() {
    if (state === "running" || state === "point" || state === "countdown") {
      const wasCountdown = state === "countdown";
      if (wasCountdown) {
        clearInterval(countdownTimer);
        clearTimeout(countdownGoTimer);
        countdownTimer = 0;
        countdownGoTimer = 0;
      }
      state = "paused";
      playerMove = 0;
      showOverlay("Ⅱ", "Match paused", "Your table is waiting. Ready when you are.", "Resume");
      overlayButton.hidden = false;
      setMessage("PAUSED", "Press resume or Space to continue.");
      pausedDuringCountdown = wasCountdown;
    } else if (state === "paused") {
      if (pausedDuringCountdown) {
        pausedDuringCountdown = false;
        beginCountdown();
      } else {
        state = "running";
        hideOverlay();
        setMessage("MATCH ON", "Return the ball. Send it wide to make the CPU move.");
        ensureLoop();
      }
    }
    updateHud();
  }

  function finishMatch(playerWon) {
    cancelAnimationFrame(frameId);
    frameId = 0;
    state = "over";
    playerMove = 0;
    matchesPlayed += 1;
    if (storage) {
      const previous = storage.getStats("ping-pong");
      storage.saveStats("ping-pong", {
        matchesPlayed: (previous.matchesPlayed || 0) + 1,
        matchesWon: (previous.matchesWon || 0) + (playerWon ? 1 : 0),
        bestPlayerScore: Math.max(previous.bestPlayerScore || 0, playerScore)
      });
      storage.updateAchievementProgress("ping-pong", "five-matches", (previous.matchesPlayed || 0) + 1);
      if (playerWon) {
        storage.updateAchievementProgress("ping-pong", "three-point-run", playerScore);
        if (cpuScore === 0) storage.updateAchievementProgress("ping-pong", "clean-match", 1);
      }
    }
    showOverlay(playerWon ? "✦" : "×", playerWon ? "You win!" : "CPU wins!", `Final score: ${playerScore} — ${cpuScore}.`, "Play again");
    setMessage(playerWon ? "MATCH WON" : "MATCH COMPLETE", playerWon ? "Nice rally. Fancy another match?" : "Reset and try a different angle next time.");
    updateHud();
  }

  function toggleMatch() {
    if (state === "running" || state === "point" || state === "countdown" || state === "paused") pauseMatch();
    else startMatch();
  }

  function setPlayerPosition(clientY) {
    const rect = canvas.getBoundingClientRect();
    const scaleY = HEIGHT / rect.height;
    playerY = clampPaddle((clientY - rect.top) * scaleY - PADDLE_HEIGHT / 2);
    draw();
  }

  document.addEventListener("keydown", (event) => {
    const key = event.key.toLowerCase();
    if (key === "arrowup" || key === "w") {
      event.preventDefault();
      playerMove = -1;
    } else if (key === "arrowdown" || key === "s") {
      event.preventDefault();
      playerMove = 1;
    } else if (event.code === "Space") {
      event.preventDefault();
      toggleMatch();
    }
  });

  document.addEventListener("keyup", (event) => {
    if (["arrowup", "arrowdown", "w", "s"].includes(event.key.toLowerCase())) playerMove = 0;
  });

  window.addEventListener("blur", () => { playerMove = 0; });

  canvas.addEventListener("pointermove", (event) => {
    if (event.pointerType === "mouse" || event.pointerType === "pen" || event.buttons > 0) {
      setPlayerPosition(event.clientY);
    }
  });

  canvas.addEventListener("pointerdown", (event) => {
    if (event.pointerType !== "mouse") setPlayerPosition(event.clientY);
  });

  document.querySelectorAll("[data-move]").forEach((button) => {
    const direction = button.dataset.move === "up" ? -1 : 1;
    button.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      playerMove = direction;
      button.setPointerCapture(event.pointerId);
    });
    const stop = () => { playerMove = 0; };
    button.addEventListener("pointerup", stop);
    button.addEventListener("pointercancel", stop);
    button.addEventListener("lostpointercapture", stop);
  });

  startButton.addEventListener("click", toggleMatch);
  overlayButton.addEventListener("click", () => {
    if (state === "paused") pauseMatch();
    else startMatch();
  });

  draw();
  updateHud();
  showOverlay("◎", "Ready to serve?", "First to 7 points wins. Move your paddle and return the ball.", "Start match");
})();
