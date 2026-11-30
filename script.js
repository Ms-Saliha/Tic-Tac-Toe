
// Tic Tac Toe Arcade 4.0

// ELEMENT SELECTOR
const $ = (id) => document.getElementById(id);

// GET SCREENS
const screens = [...document.querySelectorAll(".screen")];

// GET BOARD CELLS
const cells = [...document.querySelectorAll(".cell")];

// GET AVATARS
const avatarButtons = [...document.querySelectorAll(".avatar")];

// GET GAME MODES
const modeButtons = [...document.querySelectorAll("[data-mode]")];

// GET DIFFICULTY BUTTONS
const difficultyButtons = [...document.querySelectorAll("[data-difficulty]")];

// GET ROUND BUTTONS
const roundButtons = [...document.querySelectorAll("[data-rounds]")];

// WINNING COMBINATIONS
const WIN_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6]
];

// STORAGE
const STORAGE_KEY = "arcade4_profile";

// LOAD PROFILE
let profile = loadProfile();

// GAME SETTINGS
let mode = "computer";
let difficulty = "easy";
let rounds = 1;
let avatar = "😎";

// PLAYER NAMES
let player1 = "Player";
let player2 = "Player 2";

// BOARD
let board = Array(9).fill("");
let current = "X";

// SCORES
let roundScoreX = 0;
let roundScoreO = 0;
let roundNumber = 1;

// GAME STATUS
let gameOver = false;
let tournamentOver = false;

// EXTRA SETTINGS
let soundOn = true;
let history = profile.history || [];

let challengeProgress = {
  wins: 0,
  games: 0
};

// LOAD PROFILE
function loadProfile() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || defaultProfile();
  } catch {
    return defaultProfile();
  }
}

// DEFAULT PROFILE
function defaultProfile() {
  return {
    wins: 0,
    losses: 0,
    draws: 0,
    games: 0,
    xp: 0,
    coins: 0,
    history: [],
    unlocked: ["blue"],
    theme: "blue",
    avatar: "😎",
    name: "Player"
  };
}

// SAVE PROFILE
function saveProfile() {
  profile.history = history;

  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(profile)
  );
}

// LEVEL
function level() {
  return Math.floor(profile.xp / 100) + 1;
}

// SCREEN SWITCH
function showScreen(id) {
  screens.forEach(screen => {
    screen.classList.toggle("active", screen.id === id);
  });
}

// MODAL
function showModal(title, message, icon = "🏆", callback) {
  $("modalTitle").textContent = title;
  $("modalMessage").textContent = message;
  $("modalIcon").textContent = icon;

  $("modal").classList.remove("hidden");

  modalCallback = callback || (() => {});
}

let modalCallback = () => {};

// MODAL BUTTON
$("modalBtn").addEventListener("click", () => {
  $("modal").classList.add("hidden");
  modalCallback();
});

// UPDATE PROFILE UI
function refreshProfileUI() {
  $("playerDisplay").textContent = profile.name || "Player";
  $("avatarDisplay").textContent = profile.avatar || "😎";
  $("levelDisplay").textContent = "LV " + level();

  $("coinsDisplay").textContent = profile.coins;
  $("xpDisplay").textContent = profile.xp;
  $("winsDisplay").textContent = profile.wins;

  $("statWins").textContent = profile.wins;
  $("statLosses").textContent = profile.losses;
  $("statDraws").textContent = profile.draws;
  $("statGames").textContent = profile.games;
  $("statXP").textContent = profile.xp;
  $("statCoins").textContent = profile.coins;

  $("levelText").textContent = "Level " + level();

  $("xpProgress").style.width =
    (profile.xp % 100) + "%";

  $("xpLabel").textContent =
    (profile.xp % 100) + " / 100 XP";

  $("storeCoins").textContent = profile.coins;
}

// SELECT BUTTON
function setSelected(group, button) {
  group.forEach(btn => {
    btn.classList.remove("selected");
  });

  button.classList.add("selected");
}

// DIFFICULTY BUTTON STATUS
// All difficulty buttons remain enabled.
function updateDifficultyButtons() {
  difficultyButtons.forEach(button => {
    button.disabled = false;
  });
}

// AVATAR SELECTION
avatarButtons.forEach(btn => {
  btn.addEventListener("click", () => {
    setSelected(avatarButtons, btn);
    avatar = btn.dataset.avatar;
  });
});

// GAME MODE SELECTION
modeButtons.forEach(btn => {
  btn.addEventListener("click", () => {

    setSelected(modeButtons, btn);

    mode = btn.dataset.mode;

    $("player2InputBox").classList.toggle(
      "hidden",
      mode !== "twoPlayer"
    );

    // FIX: Difficulty always enabled
    updateDifficultyButtons();
  });
});

// DIFFICULTY SELECTION
difficultyButtons.forEach(btn => {
  btn.addEventListener("click", () => {

    // FIX: Works in both game modes
    setSelected(difficultyButtons, btn);

    difficulty = btn.dataset.difficulty;

  });
});

// ROUND SELECTION
roundButtons.forEach(btn => {
  btn.addEventListener("click", () => {

    setSelected(roundButtons, btn);

    rounds = Number(btn.dataset.rounds);
  });
});

// MULTIPLAYER LOBBY
$("lobbyBtn").addEventListener("click", () => {

  const twoPlayerButton = modeButtons.find(
    btn => btn.dataset.mode === "twoPlayer"
  );

  setSelected(modeButtons, twoPlayerButton);

  mode = "twoPlayer";

  $("player2InputBox").classList.remove("hidden");

  // FIX: Keep difficulty enabled
  updateDifficultyButtons();

  $("player2Name").focus();
});

// START GAME
$("startBtn").addEventListener("click", startTournament);

// START TOURNAMENT
function startTournament() {

  player1 =
    $("playerName").value.trim() || "Player";

  if (mode === "twoPlayer") {
    player2 =
      $("player2Name").value.trim() || "Player 2";
  } else {
    player2 = "Computer";
  }

  profile.name = player1;
  profile.avatar = avatar;

  saveProfile();
  refreshProfileUI();

  roundScoreX = 0;
  roundScoreO = 0;
  roundNumber = 1;
  tournamentOver = false;

  showScreen("gameScreen");

  prepareRound();
}

// PREPARE ROUND
function prepareRound() {

  board = Array(9).fill("");
  current = "X";
  gameOver = false;

  cells.forEach(cell => {
    cell.textContent = "";
    cell.classList.remove("o", "win");
    cell.disabled = false;
  });

  $("playerScore").textContent = roundScoreX;
  $("opponentScore").textContent = roundScoreO;

  $("gameAvatar").textContent = avatar;

  $("gamePlayerName").textContent = player1;
  $("opponentName").textContent = player2;

  $("opponentAvatar").textContent =
    mode === "computer" ? "🤖" : "👤";

  $("turnMessage").textContent = turnText();

  $("tournamentInfo").textContent =
    rounds === 1
      ? "Single match"
      : `Round ${roundNumber} of ${rounds}`;

  $("nextRoundBtn").disabled = true;
}

// TURN MESSAGE
function turnText() {
  return current === "X"
    ? `${player1} (X), your turn`
    : `${player2} (O), your turn`;
}

// CELL CLICK
cells.forEach(cell => {
  cell.addEventListener("click", () => {

    const index = Number(cell.dataset.index);

    if (
      gameOver ||
      board[index] ||
      (mode === "computer" && current === "O")
    ) {
      return;
    }

    makeMove(index, current);

    if (!gameOver && mode === "computer" && current === "O") {

      $("turnMessage").textContent = "Computer is thinking...";

      setTimeout(computerMove, 350);
    }
  });
});

// MAKE MOVE
function makeMove(index, symbol) {

  if (board[index] || gameOver) return;

  board[index] = symbol;

  cells[index].textContent = symbol;

  cells[index].classList.toggle(
    "o",
    symbol === "O"
  );

  cells[index].disabled = true;

  const winner = findWinner(board);

  if (winner) {
    finishRound(winner);
    return;
  }

  if (board.every(Boolean)) {
    finishRound("draw");
    return;
  }

  current = symbol === "X" ? "O" : "X";

  $("turnMessage").textContent = turnText();
}

// FIND WINNER
function findWinner(b) {

  for (const line of WIN_LINES) {

    const [a, c, d] = line;

    if (
      b[a] &&
      b[a] === b[c] &&
      b[a] === b[d]
    ) {
      return {
        symbol: b[a],
        line
      };
    }
  }

  return null;
}

// COMPUTER MOVE
function computerMove() {

  if (gameOver || mode !== "computer" || current !== "O") return;

  const index = chooseMove();

  if (index !== null) {
    makeMove(index, "O");
  }
}

// COMPUTER STRATEGY
function chooseMove() {

  const empty = board
    .map((value, index) => value ? null : index)
    .filter(value => value !== null);

  if (!empty.length) return null;

  // EASY
  if (difficulty === "easy") {

    return empty[
      Math.floor(Math.random() * empty.length)
    ];
  }

  // MEDIUM
  if (difficulty === "medium") {

    const win = bestImmediate("O");

    if (win !== null) return win;

    const block = bestImmediate("X");

    if (block !== null) return block;

    if (board[4] === "") return 4;

    return empty[
      Math.floor(Math.random() * empty.length)
    ];
  }

  // HARD
  if (difficulty === "hard") {
    return minimax(board, "O").index;
  }

  return empty[0];
}

// FIND IMMEDIATE MOVE
function bestImmediate(symbol) {

  const empty = board
    .map((value, index) => value ? null : index)
    .filter(value => value !== null);

  for (const index of empty) {

    const copy = board.slice();

    copy[index] = symbol;

    if (findWinner(copy)) {
      return index;
    }
  }

  return null;
}

// MINIMAX
function minimax(b, symbol) {

  const win = findWinner(b);

  if (win) {
    return {
      score: win.symbol === "O" ? 10 : -10,
      index: null
    };
  }

  if (b.every(Boolean)) {
    return {
      score: 0,
      index: null
    };
  }

  let best = {
    score: symbol === "O" ? -Infinity : Infinity,
    index: null
  };

  const empty = b
    .map((value, index) => value ? null : index)
    .filter(value => value !== null);

  for (const index of empty) {

    const copy = b.slice();

    copy[index] = symbol;

    const result = minimax(
      copy,
      symbol === "O" ? "X" : "O"
    );

    if (
      symbol === "O" &&
      result.score > best.score
    ) {
      best = {
        score: result.score,
        index
      };
    }

    if (
      symbol === "X" &&
      result.score < best.score
    ) {
      best = {
        score: result.score,
        index
      };
    }
  }

  return best;
}

// FINISH ROUND
function finishRound(result) {

  gameOver = true;

  cells.forEach(cell => {
    cell.disabled = true;
  });

  $("nextRoundBtn").disabled = false;

  let message;
  let icon = "🤝";

  if (result === "draw") {

    profile.draws++;
    profile.games++;

    message = "The round is a draw!";

    challengeProgress.games++;

  } else {

    result.line.forEach(index => {
      cells[index].classList.add("win");
    });

    if (result.symbol === "X") {

      roundScoreX++;

      profile.wins++;
      profile.games++;
      profile.xp += 25;
      profile.coins += 10;

      challengeProgress.wins++;

      icon = "🏆";

      message =
        `${player1} wins this round! +25 XP and 10 coins.`;

    } else {

      roundScoreO++;

      if (mode === "computer") {

        profile.losses++;
        profile.games++;

        message = "Computer wins this round.";

      } else {

        profile.games++;
        profile.xp += 25;
        profile.coins += 10;

        challengeProgress.wins++;

        icon = "🏆";

        message =
          `${player2} wins this round! +25 XP and 10 coins.`;
      }
    }
  }

  $("playerScore").textContent = roundScoreX;
  $("opponentScore").textContent = roundScoreO;

  if (result === "draw") {
    profile.xp += 5;
    profile.coins += 2;
  }

  history.unshift({
    date: new Date().toLocaleString(),

    result:
      result === "draw"
        ? "Draw"
        : `${result.symbol === "X" ? player1 : player2} won`,

    mode: mode === "computer" ? "Computer" : "2 Players"
  });

  history = history.slice(0, 30);

  saveProfile();

  refreshProfileUI();

  renderChallenges();

  if (tournamentHasWinner()) {

    tournamentOver = true;

    $("nextRoundBtn").disabled = true;

    showModal(
      "Tournament complete",
      `${roundScoreX > roundScoreO ? player1 : player2} won the tournament!`,
      "🏆"
    );

  } else if (rounds === 1) {

    tournamentOver = true;

    $("nextRoundBtn").disabled = true;

    showModal(
      "Round complete",
      message,
      icon
    );

  } else {

    showModal(
      "Round complete",
      message,
      icon
    );
  }
}

// TOURNAMENT WINNER CHECK
function tournamentHasWinner() {

  if (rounds === 1) return false;

  const target = Math.ceil(rounds / 2);

  return (
    roundScoreX >= target ||
    roundScoreO >= target ||
    roundNumber >= rounds
  );
}

// NEXT ROUND
$("nextRoundBtn").addEventListener("click", () => {

  if (gameOver && !tournamentOver) {

    if (rounds > 1 && roundNumber < rounds) {

      roundNumber++;

      prepareRound();

    } else {

      showModal(
        "Tournament complete",

        roundScoreX === roundScoreO
          ? "Tournament ended in a tie."
          : `${roundScoreX > roundScoreO ? player1 : player2} won the tournament!`,

        "🏆"
      );

      tournamentOver = true;
    }
  }
});

// RESTART ROUND
$("restartBtn").addEventListener("click", () => {
  prepareRound();
});

// HOME BUTTON
$("homeBtn").addEventListener("click", () => {
  showScreen("homeScreen");
  refreshProfileUI();
});

// STATISTICS
$("statsBtn").addEventListener("click", () => {
  refreshProfileUI();
  showScreen("statsScreen");
});

// HISTORY
$("historyBtn").addEventListener("click", () => {
  renderHistory();
  showScreen("historyScreen");
});

// LEADERBOARD
$("leaderboardBtn").addEventListener("click", () => {
  renderLeaderboard();
  showScreen("leaderboardScreen");
});

// STORE
$("storeBtn").addEventListener("click", () => {
  renderStore();
  showScreen("storeScreen");
});

// BACK BUTTONS
document.querySelectorAll(".backBtn").forEach(btn => {
  btn.addEventListener("click", () => {
    showScreen("homeScreen");
  });
});

// CLEAR HISTORY
$("clearHistoryBtn").addEventListener("click", () => {

  history = [];
  profile.history = [];

  saveProfile();

  renderHistory();
});

// SOUND
$("soundBtn").addEventListener("click", () => {

  soundOn = !soundOn;

  $("soundBtn").textContent =
    soundOn ? "🔊 Sound ON" : "🔇 Sound OFF";
});

// RESET PROFILE
$("resetBtn").addEventListener("click", () => {

  showModal(
    "Reset profile?",
    "This will reset saved wins, stats, coins, XP and history.",
    "♻",
    () => {

      profile = defaultProfile();

      history = [];

      saveProfile();

      refreshProfileUI();

      renderChallenges();

      renderStore();
    }
  );
});

// HISTORY RENDER
function renderHistory() {

  const box = $("historyList");

  box.innerHTML = "";

  if (!history.length) {

    box.innerHTML =
      '<p class="muted">No games played yet.</p>';

    return;
  }

  history.forEach(item => {

    const div = document.createElement("div");

    div.className = "history-item";

    div.innerHTML = `
      <span>
        ${escapeHTML(item.result)}
        <small class="muted">
          (${escapeHTML(item.mode)})
        </small>
      </span>

      <small>${escapeHTML(item.date)}</small>
    `;

    box.append(div);
  });
}

// LEADERBOARD
function renderLeaderboard() {

  const box = $("leaderboardList");

  box.innerHTML = `
    <div class="leader-item">
      <span>🥇 ${escapeHTML(profile.name || "Player")}</span>
      <strong>${profile.wins} wins</strong>
    </div>
  `;
}

// THEMES
const themes = [
  {
    id: "blue",
    name: "Blue Arcade",
    cost: 0,
    cls: ""
  },

  {
    id: "purple",
    name: "Purple",
    cost: 30,
    cls: "theme-purple"
  },

  {
    id: "green",
    name: "Green",
    cost: 50,
    cls: "theme-green"
  },

  {
    id: "gold",
    name: "Gold",
    cost: 80,
    cls: "theme-gold"
  },

  {
    id: "ice",
    name: "Ice",
    cost: 100,
    cls: "theme-ice"
  }
];

// APPLY THEME
function applyTheme() {

  document.body.classList.remove(
    "theme-purple",
    "theme-green",
    "theme-gold",
    "theme-ice"
  );

  const theme = themes.find(
    item => item.id === profile.theme
  );

  if (theme && theme.cls) {
    document.body.classList.add(theme.cls);
  }
}

// THEME STORE
function renderStore() {

  const box = $("themeStore");

  box.innerHTML = "";

  themes.forEach(theme => {

    const item = document.createElement("div");

    item.className = "theme-item";

    const unlocked =
      profile.unlocked.includes(theme.id);

    item.innerHTML = `
      <span>
        ${theme.name}
        ${profile.theme === theme.id ? "(Active)" : ""}
      </span>

      <span>
        ${unlocked ? "Unlocked" : `🪙 ${theme.cost}`}
      </span>

      <button class="menu-btn">
        ${profile.theme === theme.id
          ? "Active"
          : unlocked
            ? "Apply"
            : "Unlock"}
      </button>
    `;

    const button = item.querySelector("button");

    button.disabled = profile.theme === theme.id;

    button.addEventListener("click", () => {

      if (!unlocked) {

        if (profile.coins < theme.cost) {

          showModal(
            "Not enough coins",
            `You need ${theme.cost} coins to unlock this theme.`,
            "🪙"
          );

          return;
        }

        profile.coins -= theme.cost;

        profile.unlocked.push(theme.id);
      }

      profile.theme = theme.id;

      saveProfile();

      applyTheme();

      refreshProfileUI();

      renderStore();
    });

    box.append(item);
  });
}

// DAILY CHALLENGES
function renderChallenges() {

  const box = $("dailyChallenges");

  box.innerHTML = `
    <div class="challenge">
      <span>Play 3 rounds</span>
      <strong>${Math.min(challengeProgress.games, 3)} / 3</strong>
    </div>

    <div class="challenge">
      <span>Win 1 round</span>
      <strong>${Math.min(challengeProgress.wins, 1)} / 1</strong>
    </div>
  `;
}

// ESCAPE HTML
function escapeHTML(str) {

  return String(str).replace(/[&<>"']/g, char => {

    return {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[char];
  });
}

// PARTICLES
const canvas = $("particles");
const ctx = canvas.getContext("2d");

let particles = [];

// RESIZE CANVAS
function resizeCanvas() {

  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  particles = Array.from(
    { length: 45 },
    () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 2 + 1,
      dx: (Math.random() - .5) * .35,
      dy: (Math.random() - .5) * .35
    })
  );
}

// ANIMATION
function animateParticles() {

  ctx.clearRect(
    0,
    0,
    canvas.width,
    canvas.height
  );

  ctx.fillStyle = "rgba(104,225,253,.35)";

  particles.forEach(p => {

    p.x += p.dx;
    p.y += p.dy;

    if (p.x < 0 || p.x > canvas.width) {
      p.dx *= -1;
    }

    if (p.y < 0 || p.y > canvas.height) {
      p.dy *= -1;
    }

    ctx.beginPath();

    ctx.arc(
      p.x,
      p.y,
      p.r,
      0,
      Math.PI * 2
    );

    ctx.fill();
  });

  requestAnimationFrame(animateParticles);
}

// RESIZE EVENT
window.addEventListener("resize", resizeCanvas);

// START PARTICLES
resizeCanvas();
animateParticles();

// INITIAL PROFILE
profile.name = profile.name || "Player";

avatar = profile.avatar || "😎";

// FIX: Ensure difficulty buttons are enabled on page load
updateDifficultyButtons();

refreshProfileUI();

renderChallenges();

renderStore();

applyTheme();
