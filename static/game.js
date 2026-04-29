(() => {
  const GRID = 30;
  const CELL = 20;
  const TICK_MS = 110;

  const canvas = document.getElementById("board");
  const ctx = canvas.getContext("2d");
  const scoreEl = document.getElementById("score");
  const overlay = document.getElementById("overlay");
  const overlayTitle = document.getElementById("overlay-title");
  const overlaySub = document.getElementById("overlay-sub");
  const submitForm = document.getElementById("submit-form");
  const nameInput = document.getElementById("name-input");
  const scoresList = document.getElementById("scores");

  let snake, dir, nextDir, food, score, alive, started, timer;

  function reset() {
    snake = [
      { x: 14, y: 15 },
      { x: 13, y: 15 },
      { x: 12, y: 15 },
    ];
    dir = { x: 1, y: 0 };
    nextDir = dir;
    score = 0;
    alive = true;
    placeFood();
    updateScore();
    draw();
  }

  function placeFood() {
    while (true) {
      const f = {
        x: Math.floor(Math.random() * GRID),
        y: Math.floor(Math.random() * GRID),
      };
      if (!snake.some((s) => s.x === f.x && s.y === f.y)) {
        food = f;
        return;
      }
    }
  }

  function step() {
    if (!alive) return;
    dir = nextDir;
    const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };

    if (
      head.x < 0 ||
      head.x >= GRID ||
      head.y < 0 ||
      head.y >= GRID ||
      snake.some((s) => s.x === head.x && s.y === head.y)
    ) {
      alive = false;
      gameOver();
      return;
    }

    snake.unshift(head);
    if (head.x === food.x && head.y === food.y) {
      score += 10;
      updateScore();
      placeFood();
    } else {
      snake.pop();
    }
    draw();
  }

  function draw() {
    ctx.fillStyle = "#050805";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#ff4d6d";
    ctx.shadowColor = "#ff4d6d";
    ctx.shadowBlur = 12;
    ctx.fillRect(food.x * CELL + 2, food.y * CELL + 2, CELL - 4, CELL - 4);
    ctx.shadowBlur = 0;

    for (let i = snake.length - 1; i >= 0; i--) {
      const s = snake[i];
      const head = i === 0;
      ctx.fillStyle = head ? "#39ff7a" : "#1f7a3a";
      if (head) {
        ctx.shadowColor = "#39ff7a";
        ctx.shadowBlur = 10;
      }
      ctx.fillRect(s.x * CELL + 1, s.y * CELL + 1, CELL - 2, CELL - 2);
      ctx.shadowBlur = 0;
    }
  }

  function updateScore() {
    scoreEl.textContent = score;
  }

  function gameOver() {
    clearInterval(timer);
    overlayTitle.textContent = `GAME OVER — ${score}`;
    overlaySub.textContent = score > 0
      ? "Save your score, or press SPACE to play again."
      : "Press SPACE to try again.";
    if (score > 0) {
      submitForm.classList.remove("hidden");
      setTimeout(() => nameInput.focus(), 50);
    } else {
      submitForm.classList.add("hidden");
    }
    overlay.classList.remove("hidden");
    started = false;
  }

  function start() {
    if (started) return;
    reset();
    overlay.classList.add("hidden");
    submitForm.classList.add("hidden");
    started = true;
    timer = setInterval(step, TICK_MS);
  }

  const KEYS = {
    ArrowUp: { x: 0, y: -1 },
    ArrowDown: { x: 0, y: 1 },
    ArrowLeft: { x: -1, y: 0 },
    ArrowRight: { x: 1, y: 0 },
    w: { x: 0, y: -1 },
    s: { x: 0, y: 1 },
    a: { x: -1, y: 0 },
    d: { x: 1, y: 0 },
    W: { x: 0, y: -1 },
    S: { x: 0, y: 1 },
    A: { x: -1, y: 0 },
    D: { x: 1, y: 0 },
  };

  document.addEventListener("keydown", (e) => {
    if (e.key === " " || e.code === "Space") {
      if (!started) {
        e.preventDefault();
        start();
      }
      return;
    }
    const d = KEYS[e.key];
    if (!d || !started) return;
    e.preventDefault();
    if (d.x === -dir.x && d.y === -dir.y) return; // no 180s
    nextDir = d;
  });

  submitForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = nameInput.value.trim().slice(0, 12).toUpperCase();
    if (!name) return;
    try {
      const res = await fetch("/api/scores", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, score }),
      });
      const data = await res.json();
      renderScores(data.scores);
      submitForm.classList.add("hidden");
      overlaySub.textContent = "Saved! Press SPACE to play again.";
    } catch (err) {
      overlaySub.textContent = "Failed to save score. Press SPACE to retry.";
    }
  });

  function renderScores(list) {
    scoresList.innerHTML = "";
    if (!list || list.length === 0) {
      const li = document.createElement("li");
      li.className = "empty";
      li.textContent = "no scores yet";
      scoresList.appendChild(li);
      return;
    }
    for (const s of list) {
      const li = document.createElement("li");
      const nm = document.createElement("span");
      nm.className = "nm";
      nm.textContent = s.name;
      const sc = document.createElement("span");
      sc.className = "sc";
      sc.textContent = s.score;
      li.append(nm, sc);
      scoresList.appendChild(li);
    }
  }

  async function loadScores() {
    try {
      const res = await fetch("/api/scores");
      const data = await res.json();
      renderScores(data.scores);
    } catch (e) {
      renderScores([]);
    }
  }

  reset();
  loadScores();
})();
