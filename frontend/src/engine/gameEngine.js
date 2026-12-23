import {
  BOARD_TILES,
  CHANCE_CARDS,
  MAX_PLAYERS,
  MIN_PLAYERS,
  PLAYER_TOKENS,
  STARTING_CASH,
  START_REWARD,
} from '../constants/boardData.js';
import { TASK_DICE } from '../constants/diceTasks.js';
import { WHEEL_TASKS } from '../constants/wheelTasks.js';

function createLogEntry(text, tone = 'info') {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: Date.now(),
    text,
    tone,
  };
}

function defaultStats() {
  return {
    score: 0,
    monopolyWins: 0,
    diceRolls: 0,
    wheelSpins: 0,
    tasksCompleted: 0,
  };
}

function buildWheelSlices(level, segments, lastTask) {
  const pool = (WHEEL_TASKS[level] || WHEEL_TASKS.easy)
    .filter((t) => !lastTask || t[1] !== lastTask[1])
    .slice()
    .sort(() => Math.random() - 0.5);
  return pool.slice(0, segments);
}

export function createInitialGameState(
  sessionId,
  hostPlayer,
  transportMode = 'webrtc',
  initialGame = 'monopoly'
) {
  const token = PLAYER_TOKENS[0];
  return {
    sessionId,
    transportMode,
    activeGame: initialGame, // 'monopoly' | 'dice' | 'wheel'
    phase: 'lobby', // 'lobby' | 'playing' | 'finished'
    hostId: hostPlayer.id,
    players: [
      {
        id: hostPlayer.id,
        name: hostPlayer.name,
        cash: STARTING_CASH,
        position: 0,
        inJailTurns: 0,
        bankrupt: false,
        connected: true,
        isHost: true,
        token,
        stats: defaultStats(),
      },
    ],
    properties: {}, // { [tileId]: { ownerId, houses } }
    currentTurnIndex: 0,
    hasRolled: false,
    lastDice: null,
    pendingPurchaseTileId: null,
    lastEvent: null,
    winnerId: null,
    diceState: {
      rollId: 0,
      rolledBy: null,
      rolledByName: null,
      indices: [0, 0, 0],
      parts: null,
    },
    wheelState: {
      level: 'easy',
      segments: 10,
      speed: 1,
      spinId: 0,
      spunBy: null,
      spunByName: null,
      slices: buildWheelSlices('easy', 10, null),
      winnerIndex: -1,
      lastTask: null,
    },
    logs: [
      createLogEntry(`Session ${sessionId} created by ${hostPlayer.name}.`, 'system'),
    ],
    chat: [],
    updatedAt: Date.now(),
  };
}

export function addPlayerToGame(state, player) {
  const existing = state.players.find((p) => p.id === player.id);
  if (existing) {
    return {
      ...state,
      players: state.players.map((p) =>
        p.id === player.id ? { ...p, name: player.name || p.name, connected: true } : p
      ),
      logs: [
        ...state.logs.slice(-49),
        createLogEntry(`${existing.name} reconnected.`, 'system'),
      ],
      updatedAt: Date.now(),
    };
  }

  if (state.phase !== 'lobby' || state.players.length >= MAX_PLAYERS) {
    return state;
  }

  const token = PLAYER_TOKENS[state.players.length % PLAYER_TOKENS.length];
  const newPlayer = {
    id: player.id,
    name: player.name,
    cash: STARTING_CASH,
    position: 0,
    inJailTurns: 0,
    bankrupt: false,
    connected: true,
    isHost: false,
    token,
    stats: defaultStats(),
  };

  return {
    ...state,
    players: [...state.players, newPlayer],
    logs: [
      ...state.logs.slice(-49),
      createLogEntry(`${player.name} joined the session (${token.emoji} ${token.name}).`, 'join'),
    ],
    updatedAt: Date.now(),
  };
}

export function markPlayerDisconnected(state, playerId) {
  const target = state.players.find((p) => p.id === playerId);
  if (!target) return state;

  return {
    ...state,
    players: state.players.map((p) =>
      p.id === playerId ? { ...p, connected: false } : p
    ),
    logs: [
      ...state.logs.slice(-49),
      createLogEntry(`${target.name} disconnected.`, 'warn'),
    ],
    updatedAt: Date.now(),
  };
}

export function startGame(state, requesterId, selectedGame) {
  if (state.phase !== 'lobby') return state;
  if (requesterId !== state.hostId) return state;
  if (state.players.length < MIN_PLAYERS) return state;

  const activeGame = selectedGame || state.activeGame || 'monopoly';
  return {
    ...state,
    activeGame,
    phase: 'playing',
    currentTurnIndex: 0,
    hasRolled: false,
    lastDice: null,
    pendingPurchaseTileId: null,
    lastEvent: `${state.players[0].name}'s turn!`,
    logs: [
      ...state.logs.slice(-49),
      createLogEntry(`Game started (${activeGame.toUpperCase()}) with ${state.players.length} players!`, 'system'),
    ],
    updatedAt: Date.now(),
  };
}

export function switchGame(state, requesterId, nextGame) {
  if (requesterId !== state.hostId) return state;
  if (!['monopoly', 'dice', 'wheel'].includes(nextGame)) return state;
  if (state.activeGame === nextGame) return state;

  return {
    ...state,
    activeGame: nextGame,
    phase: state.phase === 'finished' ? 'playing' : state.phase,
    logs: [
      ...state.logs.slice(-49),
      createLogEntry(`Host switched the active game to ${nextGame.toUpperCase()}.`, 'system'),
    ],
    updatedAt: Date.now(),
  };
}

export function resetMonopolyMatch(state, requesterId) {
  if (requesterId !== state.hostId) return state;
  const players = state.players.map((p) => ({
    ...p,
    cash: STARTING_CASH,
    position: 0,
    inJailTurns: 0,
    bankrupt: false,
  }));

  return {
    ...state,
    activeGame: 'monopoly',
    phase: 'playing',
    players,
    properties: {},
    currentTurnIndex: 0,
    hasRolled: false,
    lastDice: null,
    pendingPurchaseTileId: null,
    winnerId: null,
    lastEvent: `New Monopoly match started! ${players[0].name}'s turn.`,
    logs: [
      ...state.logs.slice(-49),
      createLogEntry('Started a fresh Monopoly match.', 'system'),
    ],
    updatedAt: Date.now(),
  };
}

function getNextActivePlayerIndex(players, currentIndex) {
  const count = players.length;
  for (let offset = 1; offset <= count; offset += 1) {
    const idx = (currentIndex + offset) % count;
    if (!players[idx].bankrupt) return idx;
  }
  return currentIndex;
}

function checkWinner(players) {
  const active = players.filter((p) => !p.bankrupt);
  return active.length === 1 ? active[0].id : null;
}

function calculateRent(tile, propertyState) {
  if (!propertyState) return 0;
  const houses = propertyState.houses || 0;
  return Math.round(tile.rent * (1 + houses * 0.75));
}

export function rollDiceAndMove(state, playerId) {
  if (state.phase !== 'playing') return state;
  const currentPlayer = state.players[state.currentTurnIndex];
  if (!currentPlayer || currentPlayer.id !== playerId || currentPlayer.bankrupt) {
    return state;
  }
  if (state.hasRolled) return state;

  const d1 = Math.floor(Math.random() * 6) + 1;
  const d2 = Math.floor(Math.random() * 6) + 1;
  const total = d1 + d2;
  const isDoubles = d1 === d2;

  let players = state.players.map((p) => ({ ...p, stats: { ...p.stats } }));
  let properties = { ...state.properties };
  let player = players[state.currentTurnIndex];
  let logs = [...state.logs];
  let pendingPurchaseTileId = null;
  let lastEvent = '';

  if (player.inJailTurns > 0) {
    if (isDoubles) {
      player.inJailTurns = 0;
      logs.push(createLogEntry(`${player.name} rolled doubles (${d1}+${d2}) and escaped AIV Jail!`, 'good'));
    } else if (player.inJailTurns === 1) {
      player.inJailTurns = 0;
      player.cash -= 50;
      logs.push(createLogEntry(`${player.name} paid $50 bail to leave AIV Jail.`, 'warn'));
    } else {
      player.inJailTurns -= 1;
      lastEvent = `${player.name} rolled ${d1} + ${d2} and stays in AIV Jail (${player.inJailTurns} turn left).`;
      logs.push(createLogEntry(lastEvent, 'warn'));
      return {
        ...state,
        players,
        hasRolled: true,
        lastDice: [d1, d2],
        pendingPurchaseTileId: null,
        lastEvent,
        logs: logs.slice(-50),
        updatedAt: Date.now(),
      };
    }
  }

  const oldPos = player.position;
  const newPos = (oldPos + total) % BOARD_TILES.length;
  const passedStart = oldPos + total >= BOARD_TILES.length;

  if (passedStart) {
    player.cash += START_REWARD;
    logs.push(createLogEntry(`${player.name} passed Start and collected $${START_REWARD}!`, 'good'));
  }

  player.position = newPos;
  const tile = BOARD_TILES[newPos];
  lastEvent = `${player.name} rolled ${d1} + ${d2} (${total}) and landed on ${tile.name}.`;
  logs.push(createLogEntry(lastEvent, 'move'));

  if (tile.type === 'gotojail') {
    player.position = 10;
    player.inJailTurns = 2;
    lastEvent = `${player.name} was sent to AIV Jail!`;
    logs.push(createLogEntry(lastEvent, 'warn'));
  } else if (tile.type === 'chance') {
    const card = CHANCE_CARDS[Math.floor(Math.random() * CHANCE_CARDS.length)];
    lastEvent = `Chance: ${card.text}`;
    logs.push(createLogEntry(`${player.name} drew Chance: "${card.text}"`, 'chance'));
    if (card.type === 'cash') {
      player.cash += card.amount;
    } else if (card.type === 'move') {
      player.position = card.target;
      if (card.target === 0) player.cash += START_REWARD;
    } else if (card.type === 'jail') {
      player.position = 10;
      player.inJailTurns = 2;
    }
  } else if (tile.type === 'property' || tile.type === 'infra') {
    const prop = properties[tile.id];
    if (!prop) {
      if (player.cash >= tile.price) {
        pendingPurchaseTileId = tile.id;
      } else {
        logs.push(createLogEntry(`${player.name} cannot afford ${tile.name} ($${tile.price}).`, 'info'));
      }
    } else if (prop.ownerId !== player.id) {
      const ownerIdx = players.findIndex((p) => p.id === prop.ownerId);
      if (ownerIdx !== -1 && !players[ownerIdx].bankrupt) {
        const rent = calculateRent(tile, prop);
        player.cash -= rent;
        players[ownerIdx].cash += rent;
        lastEvent = `${player.name} paid $${rent} rent to ${players[ownerIdx].name} for ${tile.name}.`;
        logs.push(createLogEntry(lastEvent, 'rent'));
      }
    }
  }

  if (player.cash < 0) {
    player.bankrupt = true;
    Object.keys(properties).forEach((tId) => {
      if (properties[tId].ownerId === player.id) {
        delete properties[tId];
      }
    });
    lastEvent = `${player.name} went bankrupt!`;
    logs.push(createLogEntry(lastEvent, 'danger'));
  }

  const winnerId = checkWinner(players);
  if (winnerId) {
    const wIdx = players.findIndex((p) => p.id === winnerId);
    if (wIdx !== -1) {
      players[wIdx].stats.monopolyWins += 1;
      players[wIdx].stats.score += 100;
    }
  }

  return {
    ...state,
    players,
    properties,
    hasRolled: true,
    lastDice: [d1, d2],
    pendingPurchaseTileId,
    lastEvent,
    winnerId,
    phase: winnerId ? 'finished' : state.phase,
    logs: logs.slice(-50),
    updatedAt: Date.now(),
  };
}

export function buyProperty(state, playerId) {
  if (state.phase !== 'playing') return state;
  const currentPlayer = state.players[state.currentTurnIndex];
  if (!currentPlayer || currentPlayer.id !== playerId) return state;
  if (state.pendingPurchaseTileId === null) return state;

  const tile = BOARD_TILES[state.pendingPurchaseTileId];
  if (!tile || state.properties[tile.id] || currentPlayer.cash < tile.price) {
    return state;
  }

  const players = state.players.map((p, idx) =>
    idx === state.currentTurnIndex ? { ...p, cash: p.cash - tile.price } : p
  );

  const properties = {
    ...state.properties,
    [tile.id]: { ownerId: playerId, houses: 0 },
  };

  const eventText = `${currentPlayer.name} bought ${tile.name} for $${tile.price}!`;

  return {
    ...state,
    players,
    properties,
    pendingPurchaseTileId: null,
    lastEvent: eventText,
    logs: [...state.logs.slice(-49), createLogEntry(eventText, 'good')],
    updatedAt: Date.now(),
  };
}

export function buildHouse(state, playerId, tileId) {
  if (state.phase !== 'playing') return state;
  const currentPlayer = state.players[state.currentTurnIndex];
  if (!currentPlayer || currentPlayer.id !== playerId) return state;

  const tile = BOARD_TILES[tileId];
  const prop = state.properties[tileId];
  if (!tile || tile.type !== 'property' || !prop || prop.ownerId !== playerId) {
    return state;
  }
  if (prop.houses >= 4 || currentPlayer.cash < tile.houseCost) {
    return state;
  }

  const players = state.players.map((p, idx) =>
    idx === state.currentTurnIndex ? { ...p, cash: p.cash - tile.houseCost } : p
  );

  const properties = {
    ...state.properties,
    [tileId]: { ...prop, houses: prop.houses + 1 },
  };

  const eventText = `${currentPlayer.name} built a house on ${tile.name} ($${tile.houseCost}).`;

  return {
    ...state,
    players,
    properties,
    lastEvent: eventText,
    logs: [...state.logs.slice(-49), createLogEntry(eventText, 'good')],
    updatedAt: Date.now(),
  };
}

export function endTurn(state, playerId) {
  if (state.phase !== 'playing') return state;
  const currentPlayer = state.players[state.currentTurnIndex];
  if (!currentPlayer || currentPlayer.id !== playerId) return state;
  if (!state.hasRolled && !currentPlayer.bankrupt) return state;

  const nextIndex = getNextActivePlayerIndex(state.players, state.currentTurnIndex);
  const nextPlayer = state.players[nextIndex];

  return {
    ...state,
    currentTurnIndex: nextIndex,
    hasRolled: false,
    pendingPurchaseTileId: null,
    lastEvent: `${nextPlayer.name}'s turn!`,
    logs: [
      ...state.logs.slice(-49),
      createLogEntry(`Turn passed to ${nextPlayer.name}.`, 'info'),
    ],
    updatedAt: Date.now(),
  };
}

export function declareBankruptcy(state, playerId) {
  if (state.phase !== 'playing') return state;
  const targetIdx = state.players.findIndex((p) => p.id === playerId);
  if (targetIdx === -1 || state.players[targetIdx].bankrupt) return state;

  const players = state.players.map((p, idx) =>
    idx === targetIdx
      ? { ...p, bankrupt: true, cash: 0 }
      : { ...p, stats: { ...p.stats } }
  );
  const properties = { ...state.properties };
  Object.keys(properties).forEach((tId) => {
    if (properties[tId].ownerId === playerId) {
      delete properties[tId];
    }
  });

  const winnerId = checkWinner(players);
  if (winnerId) {
    const wIdx = players.findIndex((p) => p.id === winnerId);
    if (wIdx !== -1) {
      players[wIdx].stats.monopolyWins += 1;
      players[wIdx].stats.score += 100;
    }
  }

  let currentTurnIndex = state.currentTurnIndex;
  let hasRolled = state.hasRolled;
  if (!winnerId && targetIdx === state.currentTurnIndex) {
    currentTurnIndex = getNextActivePlayerIndex(players, state.currentTurnIndex);
    hasRolled = false;
  }

  const targetName = state.players[targetIdx].name;
  const eventText = `${targetName} declared bankruptcy!`;

  return {
    ...state,
    players,
    properties,
    currentTurnIndex,
    hasRolled,
    pendingPurchaseTileId: null,
    winnerId,
    phase: winnerId ? 'finished' : state.phase,
    lastEvent: winnerId
      ? `${players.find((p) => p.id === winnerId)?.name} wins the game!`
      : eventText,
    logs: [...state.logs.slice(-49), createLogEntry(eventText, 'danger')],
    updatedAt: Date.now(),
  };
}

/* ==================== 3D ROLLING DICE ACTIONS ==================== */
export function rollTaskDice(state, playerId, explicitIndices = null) {
  const actor = state.players.find((p) => p.id === playerId);
  if (!actor) return state;

  const indices =
    Array.isArray(explicitIndices) && explicitIndices.length === 3
      ? explicitIndices
      : [
          Math.floor(Math.random() * 6),
          Math.floor(Math.random() * 6),
          Math.floor(Math.random() * 6),
        ];

  const parts = TASK_DICE.map((die, idx) => {
    const raw = die.tasks[indices[idx]];
    return raw.split(' ').slice(1).join(' ');
  });

  const players = state.players.map((p) =>
    p.id === playerId
      ? { ...p, stats: { ...p.stats, diceRolls: (p.stats?.diceRolls || 0) + 1 } }
      : p
  );

  const challenge = parts.join(' ');
  return {
    ...state,
    players,
    diceState: {
      rollId: (state.diceState?.rollId || 0) + 1,
      rolledBy: playerId,
      rolledByName: actor.name,
      indices,
      parts,
    },
    logs: [
      ...state.logs.slice(-49),
      createLogEntry(`${actor.name} rolled Task Dice: "${challenge}"`, 'chance'),
    ],
    updatedAt: Date.now(),
  };
}

/* ==================== WHEEL OF TASKS ACTIONS ==================== */
export function configureWheel(state, playerId, config) {
  const actor = state.players.find((p) => p.id === playerId);
  if (!actor) return state;

  const level = config.level || state.wheelState.level;
  const segments = Number(config.segments || state.wheelState.segments);
  const speed = Number(config.speed || state.wheelState.speed);

  return {
    ...state,
    wheelState: {
      ...state.wheelState,
      level,
      segments,
      speed,
      slices: buildWheelSlices(level, segments, state.wheelState.lastTask),
      winnerIndex: -1,
    },
    updatedAt: Date.now(),
  };
}

export function spinTaskWheel(state, playerId) {
  const actor = state.players.find((p) => p.id === playerId);
  if (!actor) return state;

  const { level, segments, speed, lastTask } = state.wheelState;
  const slices = buildWheelSlices(level, segments, lastTask);
  const winnerIndex = Math.floor(Math.random() * segments);
  const winningTask = slices[winnerIndex];

  const players = state.players.map((p) =>
    p.id === playerId
      ? { ...p, stats: { ...p.stats, wheelSpins: (p.stats?.wheelSpins || 0) + 1 } }
      : p
  );

  return {
    ...state,
    players,
    wheelState: {
      level,
      segments,
      speed,
      spinId: (state.wheelState?.spinId || 0) + 1,
      spunBy: playerId,
      spunByName: actor.name,
      slices,
      winnerIndex,
      lastTask: winningTask,
    },
    logs: [
      ...state.logs.slice(-49),
      createLogEntry(`${actor.name} spun Wheel of Tasks: ${winningTask[0]} ${winningTask[1]}!`, 'chance'),
    ],
    updatedAt: Date.now(),
  };
}

export function completeChallenge(state, playerId, source = 'Challenge') {
  const actor = state.players.find((p) => p.id === playerId);
  if (!actor) return state;

  const players = state.players.map((p) =>
    p.id === playerId
      ? {
          ...p,
          stats: {
            ...p.stats,
            tasksCompleted: (p.stats?.tasksCompleted || 0) + 1,
            score: (p.stats?.score || 0) + 10,
          },
        }
      : p
  );

  return {
    ...state,
    players,
    logs: [
      ...state.logs.slice(-49),
      createLogEntry(`${actor.name} completed the ${source} (+10 pts)!`, 'good'),
    ],
    updatedAt: Date.now(),
  };
}

export function addChatMessage(state, playerId, text) {
  const clean = text.trim().slice(0, 200);
  if (!clean) return state;
  const sender = state.players.find((p) => p.id === playerId);
  if (!sender) return state;

  const msg = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    senderId: playerId,
    senderName: sender.name,
    senderEmoji: sender.token.emoji,
    text: clean,
    timestamp: Date.now(),
  };

  return {
    ...state,
    chat: [...state.chat.slice(-49), msg],
    updatedAt: Date.now(),
  };
}
