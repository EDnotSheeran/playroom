(() => {
  "use strict";

  const SIZE = 4;
  const BEST_KEY = "playroom-2048-best";
  const storage = window.PlayroomStorage;
  const achievementDefinitions = [
    { id: "first-play", title: "First Play", description: "Make your first move.", target: 1 },
    { id: "getting-started", title: "Getting Started", description: "Make 10 moves.", target: 10 },
    { id: "big-merger", title: "Big Merger", description: "Create a 512 tile.", target: 512 },
    { id: "almost-there", title: "Almost There", description: "Create a 1024 tile.", target: 1024 },
    { id: "2048-master", title: "2048 Master", description: "Create the 2048 tile.", target: 2048 }
  ];
  const boardElement = document.getElementById("board");
  const scoreElement = document.getElementById("score");
  const bestElement = document.getElementById("best");
  const scorePopElement = document.getElementById("score-pop");
  const messageElement = document.getElementById("game-message");
  const modalElement = document.getElementById("modal");
  const modalTitle = document.getElementById("modal-title");
  const modalCopy = document.getElementById("modal-copy");
  const modalKicker = document.getElementById("modal-kicker");
  const modalIcon = document.getElementById("modal-icon");
  const keepPlayingButton = document.getElementById("keep-playing");
  const shareRecordButton = document.getElementById("share-record");

  let board = [];
  let score = 0;
  let best = readBest();
  let hasWon = false;
  let keepPlaying = false;
  let movesMade = 0;
  let touchStart = null;

  function readBest() {
    try {
      return Number(window.localStorage.getItem(BEST_KEY)) || 0;
    } catch {
      return 0;
    }
  }

  if (storage) {
    storage.defineAchievements("2048", achievementDefinitions);
  }

  function highestTile() {
    return Math.max(0, ...board.flat());
  }

  function recordMoveProgress() {
    if (!storage) return;
    const maximum = highestTile();
    storage.updateAchievementProgress("2048", "first-play", 1);
    storage.updateAchievementProgress("2048", "getting-started", movesMade);
    storage.updateAchievementProgress("2048", "big-merger", maximum);
    storage.updateAchievementProgress("2048", "almost-there", maximum);
    storage.updateAchievementProgress("2048", "2048-master", maximum);
    const previousStats = storage.getStats("2048");
    storage.saveStats("2048", {
      ...previousStats,
      totalMoves: (previousStats.totalMoves || 0) + 1,
      bestScore: Math.max(previousStats.bestScore || 0, score),
      highestTile: Math.max(previousStats.highestTile || 0, maximum)
    });
  }

  function emptyBoard() {
    return Array.from({ length: SIZE }, () => Array(SIZE).fill(0));
  }

  function addRandomTile() {
    const empty = [];
    board.forEach((row, rowIndex) => row.forEach((value, columnIndex) => {
      if (value === 0) empty.push([rowIndex, columnIndex]);
    }));
    if (!empty.length) return;
    const [row, column] = empty[Math.floor(Math.random() * empty.length)];
    board[row][column] = Math.random() < 0.9 ? 2 : 4;
  }

  function updateScore(points) {
    if (!points) return;
    score += points;
    if (score > best) {
      best = score;
      try { window.localStorage.setItem(BEST_KEY, String(best)); } catch { /* Storage may be unavailable. */ }
    }
    scorePopElement.textContent = `+${points}`;
    scorePopElement.classList.remove("show");
    void scorePopElement.offsetWidth;
    scorePopElement.classList.add("show");
  }

  function render() {
    scoreElement.textContent = score.toLocaleString();
    bestElement.textContent = best.toLocaleString();
    boardElement.querySelectorAll(".cell").forEach((cell) => cell.remove());

    board.forEach((row, rowIndex) => row.forEach((value, columnIndex) => {
      const cell = document.createElement("div");
      cell.className = value ? `cell tile-${value <= 2048 ? value : "super"}` : "cell empty";
      cell.setAttribute("role", "gridcell");
      cell.setAttribute("aria-label", value ? String(value) : "Empty");
      cell.textContent = value ? value.toLocaleString() : "";
      cell.dataset.row = String(rowIndex);
      cell.dataset.column = String(columnIndex);
      boardElement.appendChild(cell);
    }));
  }

  function showMessage(text, kicker = "HOW TO PLAY") {
    messageElement.innerHTML = `<span class="message-kicker">${kicker}</span><p>${text}</p>`;
  }

  function showModal(kind) {
    modalElement.hidden = false;
    shareRecordButton.hidden = score <= 0;
    if (kind === "win") {
      modalIcon.textContent = "✦";
      modalKicker.textContent = "MILESTONE UNLOCKED";
      modalTitle.textContent = "2048 reached.";
      modalCopy.textContent = "You made the tile. Keep going and see how high you can score.";
      keepPlayingButton.hidden = false;
    } else {
      modalIcon.textContent = "↗";
      modalKicker.textContent = "BOARD LOCKED";
      modalTitle.textContent = "No moves left.";
      modalCopy.textContent = `Final score: ${score.toLocaleString()}. Ready for another round?`;
      keepPlayingButton.hidden = true;
    }
    document.getElementById("modal-new-game").focus();
  }

  function hideModal() {
    modalElement.hidden = true;
  }

  function hasMoves() {
    for (let row = 0; row < SIZE; row += 1) {
      for (let column = 0; column < SIZE; column += 1) {
        if (board[row][column] === 0) return true;
        if (column < SIZE - 1 && board[row][column] === board[row][column + 1]) return true;
        if (row < SIZE - 1 && board[row][column] === board[row + 1][column]) return true;
      }
    }
    return false;
  }

  function checkMilestones() {
    if (!hasWon && board.some((row) => row.includes(2048))) {
      hasWon = true;
      showModal("win");
      return;
    }
    if (!hasMoves()) showModal("over");
  }

  function collapseLine(line) {
    const values = line.filter(Boolean);
    const merged = [];
    let gained = 0;
    for (let index = 0; index < values.length; index += 1) {
      if (values[index] === values[index + 1]) {
        const doubled = values[index] * 2;
        merged.push(doubled);
        gained += doubled;
        index += 1;
      } else {
        merged.push(values[index]);
      }
    }
    while (merged.length < SIZE) merged.push(0);
    return { line: merged, gained };
  }

  function move(direction) {
    if (!modalElement.hidden && !keepPlaying) return;
    const previous = board.map((row) => [...row]);
    let gained = 0;

    for (let index = 0; index < SIZE; index += 1) {
      let line = [];
      for (let offset = 0; offset < SIZE; offset += 1) {
        if (direction === "left") line.push(board[index][offset]);
        if (direction === "right") line.push(board[index][SIZE - 1 - offset]);
        if (direction === "up") line.push(board[offset][index]);
        if (direction === "down") line.push(board[SIZE - 1 - offset][index]);
      }

      const result = collapseLine(line);
      gained += result.gained;
      line = result.line;

      for (let offset = 0; offset < SIZE; offset += 1) {
        const value = line[offset];
        if (direction === "left") board[index][offset] = value;
        if (direction === "right") board[index][SIZE - 1 - offset] = value;
        if (direction === "up") board[offset][index] = value;
        if (direction === "down") board[SIZE - 1 - offset][index] = value;
      }
    }

    const changed = board.some((row, rowIndex) => row.some((value, columnIndex) => value !== previous[rowIndex][columnIndex]));
    if (!changed) return;

    movesMade += 1;
    updateScore(gained);
    addRandomTile();
    render();
    if (gained) showMessage(`Nice merge. +${gained} points added to your score.`, "GOOD MOVE");
    else showMessage("Keep combining matching numbers to reach 2048.");
    recordMoveProgress();
    checkMilestones();
  }

  function startNewGame(force = false) {
    if (!force && movesMade > 0 && !window.confirm("Start a new game? Your current score will be lost.")) return;
    board = emptyBoard();
    score = 0;
    hasWon = false;
    keepPlaying = false;
    movesMade = 0;
    shareRecordButton.hidden = true;
    if (storage) {
      const previousStats = storage.getStats("2048");
      storage.saveStats("2048", {
        ...previousStats,
        gamesPlayed: (previousStats.gamesPlayed || 0) + 1
      });
    }
    hideModal();
    addRandomTile();
    addRandomTile();
    render();
    showMessage("Use your <strong>arrow keys</strong> or swipe to move the tiles. Matching numbers merge into one.");
  }

  document.addEventListener("keydown", (event) => {
    const keyMap = {
      ArrowLeft: "left", a: "left", A: "left",
      ArrowRight: "right", d: "right", D: "right",
      ArrowUp: "up", w: "up", W: "up",
      ArrowDown: "down", s: "down", S: "down",
    };
    const direction = keyMap[event.key];
    if (!direction) return;
    event.preventDefault();
    move(direction);
  });

  boardElement.addEventListener("pointerdown", (event) => {
    touchStart = { x: event.clientX, y: event.clientY };
  });

  boardElement.addEventListener("pointerup", (event) => {
    if (!touchStart) return;
    const deltaX = event.clientX - touchStart.x;
    const deltaY = event.clientY - touchStart.y;
    touchStart = null;
    if (Math.max(Math.abs(deltaX), Math.abs(deltaY)) < 24) return;
    move(Math.abs(deltaX) > Math.abs(deltaY) ? (deltaX > 0 ? "right" : "left") : (deltaY > 0 ? "down" : "up"));
  });

  boardElement.addEventListener("pointercancel", () => { touchStart = null; });
  document.querySelectorAll("[data-move]").forEach((button) => {
    button.addEventListener("click", () => move(button.dataset.move));
  });
  document.getElementById("new-game").addEventListener("click", () => startNewGame());
  document.getElementById("modal-new-game").addEventListener("click", () => startNewGame(true));
  shareRecordButton.addEventListener("click", async () => {
    const basePath = window.location.pathname.split("/games/")[0];
    const shareUrl = new URL(`${basePath}/share/record/`, window.location.origin);
    shareUrl.searchParams.set("game", "2048");
    shareUrl.searchParams.set("score", String(score));
    shareUrl.searchParams.set("best", String(Math.max(best, score)));
    const url = shareUrl.toString();
    try {
      if (navigator.share) {
        await navigator.share({
          title: "2048 record — PLAYROOM",
          text: `My 2048 score is ${score.toLocaleString()}!`,
          url
        });
      } else {
        await navigator.clipboard.writeText(url);
        shareRecordButton.textContent = "Link copied!";
      }
    } catch (error) {
      if (error.name !== "AbortError") {
        shareRecordButton.textContent = "Copy the URL to share";
      }
    }
  });

  keepPlayingButton.addEventListener("click", () => {
    keepPlaying = true;
    hideModal();
    showMessage("2048 unlocked. Keep merging and chase a new high score.", "KEEP GOING");
  });

  render();
  startNewGame(true);
})();
