const SUITS = ["copas", "espadas", "oros", "bastos"];
const SUIT_SYMBOL = {
  copas: "♥",
  espadas: "♠",
  oros: "♦",
  bastos: "♣",
};
const SUIT_COLOR = {
  copas: "#60a5fa",
  espadas: "#f59e0b",
  oros: "#facc15",
  bastos: "#22c55e",
};
const RANKS = [1, 2, 3, 4, 5, 6, 7, 10, 11, 12];
const TRACK_LENGTH = 7;

const state = {
  started: false,
  runningAuto: false,
  intervalId: null,
  autoResetId: null,
  turn: 0,
  numPlayers: 4,
  players: [],
  activeSuits: [],
  deck: [],
  discard: [],
  hiddenCards: [],
  revealResolved: Array(TRACK_LENGTH).fill(false),
  horses: {},
  winner: null,
};

const el = {
  players: document.getElementById("players"),
  startBtn: document.getElementById("startBtn"),
  stepBtn: document.getElementById("stepBtn"),
  autoBtn: document.getElementById("autoBtn"),
  resetBtn: document.getElementById("resetBtn"),
  statusText: document.getElementById("statusText"),
  horsesList: document.getElementById("horsesList"),
  hiddenCards: document.getElementById("hiddenCards"),
  board: document.getElementById("board"),
  log: document.getElementById("log"),
  namesModal: document.getElementById("namesModal"),
  namesContainer: document.getElementById("namesContainer"),
  confirmNamesBtn: document.getElementById("confirmNamesBtn"),
  cancelNamesBtn: document.getElementById("cancelNamesBtn"),
};

function shuffle(array) {
  const clone = [...array];
  for (let i = clone.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [clone[i], clone[j]] = [clone[j], clone[i]];
  }
  return clone;
}

function showNamesModal() {
  const numPlayers = Number(el.players.value);
  el.namesContainer.innerHTML = "";
  
  for (let i = 1; i <= numPlayers; i += 1) {
    const div = document.createElement("div");
    div.className = "names-input-group";
    
    const label = document.createElement("label");
    label.htmlFor = `playerName${i}`;
    label.textContent = `Jugador ${i}:`;
    
    const input = document.createElement("input");
    input.type = "text";
    input.id = `playerName${i}`;
    input.placeholder = `Ingresa nombre del jugador ${i}`;
    input.value = `Jugador ${i}`;
    
    div.appendChild(label);
    div.appendChild(input);
    el.namesContainer.appendChild(div);
  }
  
  el.namesModal.classList.remove("hidden");
  document.getElementById("playerName1").focus();
}

function hideNamesModal() {
  el.namesModal.classList.add("hidden");
}

function getPlayerNames() {
  const numPlayers = Number(el.players.value);
  const names = [];
  for (let i = 1; i <= numPlayers; i += 1) {
    const input = document.getElementById(`playerName${i}`);
    const name = input.value.trim() || `Jugador ${i}`;
    names.push(name);
  }
  return names;
}

function createSpanishDeck() {
  const cards = [];
  for (const suit of SUITS) {
    for (const rank of RANKS) {
      cards.push({ suit, rank });
    }
  }
  return cards;
}

function suitLabel(suit) {
  return `${SUIT_SYMBOL[suit]} ${suit.toUpperCase()}`;
}

function cardLabel(card) {
  return `${card.rank} de ${card.suit}`;
}

function startGame() {
  stopAuto();
  state.started = true;
  state.turn = 0;
  state.winner = null;
  state.numPlayers = Number(el.players.value);

  const randomSuits = shuffle(SUITS);
  state.activeSuits = randomSuits.slice(0, state.numPlayers);

  const playerNames = getPlayerNames();
  state.players = state.activeSuits.map((suit, index) => ({
    id: index + 1,
    name: playerNames[index],
    suit,
  }));

  state.horses = state.activeSuits.reduce((acc, suit) => {
    acc[suit] = { position: 0 };
    return acc;
  }, {});

  const fullDeck = createSpanishDeck();
  const movementDeck = fullDeck.filter((card) => card.rank !== 11);
  const mixed = shuffle(movementDeck);

  state.hiddenCards = mixed.slice(0, TRACK_LENGTH).map((card) => ({
    suit: card.suit,
    rank: card.rank,
    revealed: false,
  }));

  state.deck = mixed.slice(TRACK_LENGTH);
  state.discard = [];
  state.revealResolved = Array(TRACK_LENGTH).fill(false);
  el.log.innerHTML = "";

  log(
    `Partida iniciada con ${state.numPlayers} jugadores. Caballos en juego: ${state.activeSuits
      .map((s) => suitLabel(s))
      .join(", ")}.`
  );

  setStatus("Partida activa. Presiona 'Jugar un turno' o activa el modo automático.");
  updateControls();
  render();
}

function stopAuto() {
  if (state.intervalId) {
    clearInterval(state.intervalId);
    state.intervalId = null;
  }
  state.runningAuto = false;
}

function toggleAuto() {
  if (!state.started || state.winner) return;
  if (state.runningAuto) {
    stopAuto();
    updateControls();
    return;
  }
  state.runningAuto = true;
  state.intervalId = setInterval(() => {
    playTurn();
  }, 900);
  updateControls();
}

function drawCard() {
  if (state.deck.length === 0) {
    state.deck = shuffle(state.discard);
    state.discard = [];
    if (state.deck.length > 0) {
      log("Se remezcla el descarte para continuar la partida.");
    }
  }
  if (state.deck.length === 0) return null;
  const card = state.deck.shift();
  state.discard.push(card);
  return card;
}

function playTurn() {
  if (!state.started || state.winner) return;

  state.turn += 1;
  const card = drawCard();
  if (!card) {
    setStatus("No hay más cartas disponibles. Partida finalizada sin ganador.");
    log("No hay cartas para robar. Fin de partida sin ganador.");
    stopAuto();
    updateControls();
    return;
  }

  const horse = state.horses[card.suit];
  if (horse) {
    horse.position = Math.min(TRACK_LENGTH, horse.position + 1);
    log(
      `Turno ${state.turn}: salió ${cardLabel(card)}. Avanza el caballo ${suitLabel(card.suit)} a ${horse.position}/${TRACK_LENGTH}.`
    );
  } else {
    log(`Turno ${state.turn}: salió ${cardLabel(card)}. No hay caballo de ese palo en esta partida.`);
  }

  resolveHiddenCards();
  checkWinner();
  render();
}

function resolveHiddenCards() {
  for (let i = 0; i < TRACK_LENGTH; i += 1) {
    if (state.revealResolved[i]) continue;
    const checkpoint = i + 1;
    const allPassed = state.activeSuits.every((suit) => state.horses[suit].position >= checkpoint);

    if (allPassed) {
      state.revealResolved[i] = true;
      state.hiddenCards[i].revealed = true;
      const revealedSuit = state.hiddenCards[i].suit;
      log(`Se revela la carta oculta #${checkpoint}: ${cardLabel(state.hiddenCards[i])}.`);

      if (state.horses[revealedSuit]) {
        state.horses[revealedSuit].position = Math.max(0, state.horses[revealedSuit].position - 1);
        log(`Retrocede el caballo ${suitLabel(revealedSuit)} a ${state.horses[revealedSuit].position}/${TRACK_LENGTH}.`);
      } else {
        log(`La carta revelada no afecta porque ese caballo no participa en esta partida.`);
      }
    }
  }
}

function getWinnerName() {
  if (!state.winner) return "";
  const winnerPlayer = state.players.find((p) => p.suit === state.winner);
  return winnerPlayer ? winnerPlayer.name : "";
}

function showFinalScore() {
  const winnerName = getWinnerName();
  const scoreText = `🏆 ¡${winnerName} ganó! (Caballo ${suitLabel(state.winner)} en ${state.turn} turnos)`;
  setStatus(scoreText);
}

function scheduleAutoReset() {
  if (state.autoResetId) clearTimeout(state.autoResetId);
  
  let countdownSeconds = 5;
  const updateCountdown = () => {
    if (countdownSeconds > 0) {
      const winnerName = getWinnerName();
      const msg = `🏆 ¡${winnerName} ganó! Reiniciando en ${countdownSeconds} segundo${countdownSeconds === 1 ? "" : "s"}...`;
      setStatus(msg);
      countdownSeconds -= 1;
      state.autoResetId = setTimeout(updateCountdown, 1000);
    } else {
      resetGame();
    }
  };
  
  updateCountdown();
}

function checkWinner() {
  const winnerSuit = state.activeSuits.find((suit) => state.horses[suit].position >= TRACK_LENGTH);
  if (!winnerSuit) return;

  state.winner = winnerSuit;
  stopAuto();
  showFinalScore();
  log(`🏆 Fin de partida: gana ${suitLabel(winnerSuit)} en ${state.turn} turnos.`);
  updateControls();
  scheduleAutoReset();
}

function setStatus(text) {
  el.statusText.textContent = text;
}

function log(message) {
  const item = document.createElement("li");
  item.textContent = message;
  el.log.prepend(item);
}

function renderHorsesList() {
  el.horsesList.innerHTML = "";
  state.players.forEach((player) => {
    const li = document.createElement("li");
    li.className = `suit-${player.suit}`;
    li.textContent = `${player.name} → Caballo ${suitLabel(player.suit)}`;
    el.horsesList.appendChild(li);
  });
}

function renderHiddenCards() {
  el.hiddenCards.innerHTML = "";
  state.hiddenCards.forEach((card, index) => {
    const div = document.createElement("div");
    div.className = `hidden-card ${card.revealed ? "revealed" : ""} ${card.revealed ? `suit-${card.suit}` : ""}`;
    div.textContent = card.revealed ? `${SUIT_SYMBOL[card.suit]} ${index + 1}` : `? ${index + 1}`;
    el.hiddenCards.appendChild(div);
  });
}

function renderBoard() {
  el.board.innerHTML = "";
  state.activeSuits.forEach((suit) => {
    const lane = document.createElement("div");
    lane.className = "lane";

    const top = document.createElement("div");
    top.className = `lane__top suit-${suit}`;
    const pos = state.horses[suit].position;
    const winnerTag = state.winner === suit ? " (GANADOR)" : "";
    top.innerHTML = `<strong>${suitLabel(suit)}${winnerTag}</strong><span>${pos}/${TRACK_LENGTH}</span>`;

    const track = document.createElement("div");
    track.className = "track";
    for (let i = 0; i <= TRACK_LENGTH; i += 1) {
      const cell = document.createElement("div");
      cell.className = "cell";
      if (i === pos) {
        cell.classList.add("active");
        cell.textContent = SUIT_SYMBOL[suit];
      } else {
        cell.textContent = i;
      }
      track.appendChild(cell);
    }

    lane.appendChild(top);
    lane.appendChild(track);
    el.board.appendChild(lane);
  });
}

function updateControls() {
  el.stepBtn.disabled = !state.started || Boolean(state.winner);
  el.autoBtn.disabled = !state.started || Boolean(state.winner);
  el.resetBtn.disabled = !state.started;
  el.autoBtn.textContent = `Auto: ${state.runningAuto ? "ON" : "OFF"}`;
  updateStepButtonColor();
}

function updateStepButtonColor() {
  if (!state.started || state.numPlayers === 0) {
    el.stepBtn.style.backgroundColor = "";
    el.stepBtn.style.borderColor = "#4b5563";
    el.stepBtn.style.color = "var(--text)";
    return;
  }

  const currentPlayerIndex = state.turn % state.numPlayers;
  const currentSuit = state.activeSuits[currentPlayerIndex];
  const color = SUIT_COLOR[currentSuit];

  el.stepBtn.style.backgroundColor = color;
  el.stepBtn.style.borderColor = color;
  el.stepBtn.style.color = "#000";
  el.stepBtn.style.fontWeight = "600";
}

function resetGame() {
  stopAuto();
  if (state.autoResetId) {
    clearTimeout(state.autoResetId);
    state.autoResetId = null;
  }
  state.started = false;
  state.turn = 0;
  state.players = [];
  state.activeSuits = [];
  state.deck = [];
  state.discard = [];
  state.hiddenCards = [];
  state.horses = {};
  state.revealResolved = Array(TRACK_LENGTH).fill(false);
  state.winner = null;
  setStatus('Configura jugadores y presiona "Iniciar partida".');
  el.horsesList.innerHTML = "";
  el.hiddenCards.innerHTML = "";
  el.board.innerHTML = "";
  el.log.innerHTML = "";
  updateControls();
}

function render() {
  renderHorsesList();
  renderHiddenCards();
  renderBoard();
  updateControls();
  if (state.winner) {
    el.statusText.innerHTML = `<span class="winner">¡Ganó el caballo ${suitLabel(state.winner)}!</span>`;
  }
}

el.startBtn.addEventListener("click", showNamesModal);
el.stepBtn.addEventListener("click", playTurn);
el.autoBtn.addEventListener("click", toggleAuto);
el.resetBtn.addEventListener("click", resetGame);
el.confirmNamesBtn.addEventListener("click", () => {
  hideNamesModal();
  startGame();
});
el.cancelNamesBtn.addEventListener("click", hideNamesModal);

updateControls();