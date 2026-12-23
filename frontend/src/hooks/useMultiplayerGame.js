import { useCallback, useEffect, useRef, useState } from 'react';
import {
  addChatMessage,
  addPlayerToGame,
  buildHouse,
  buyProperty,
  completeChallenge,
  configureWheel,
  createInitialGameState,
  declareBankruptcy,
  endTurn,
  markPlayerDisconnected,
  resetMonopolyMatch,
  rollDiceAndMove,
  rollTaskDice,
  spinTaskWheel,
  startGame as engineStartGame,
  switchGame as engineSwitchGame,
} from '../engine/gameEngine.js';
import { generateSessionId, PeerManager } from '../network/peerManager.js';

function getOrCreateTabPlayerId() {
  const key = 'cmu_monopoly_player_id';
  let id = sessionStorage.getItem(key);
  if (!id) {
    id = `p-${Math.random().toString(36).slice(2, 9)}`;
    sessionStorage.setItem(key, id);
  }
  return id;
}

export function useMultiplayerGame() {
  const [localPlayerId] = useState(getOrCreateTabPlayerId);
  const [connectionStatus, setConnectionStatus] = useState('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [role, setRole] = useState(null);
  const [gameState, setGameState] = useState(null);

  const peerRef = useRef(null);
  const stateRef = useRef(null);
  const roleRef = useRef(null);

  const updateAndSyncState = useCallback((nextState) => {
    stateRef.current = nextState;
    setGameState(nextState);
    if (roleRef.current === 'host' && peerRef.current) {
      peerRef.current.broadcast({
        type: 'STATE_SYNC',
        state: nextState,
      });
    }
  }, []);

  const applyHostAction = useCallback(
    (actionType, actorId, payload = {}) => {
      const current = stateRef.current;
      if (!current) return;

      let next = current;
      switch (actionType) {
        case 'START_GAME':
          next = engineStartGame(current, actorId, payload.gameId);
          break;
        case 'SWITCH_GAME':
          next = engineSwitchGame(current, actorId, payload.gameId);
          break;
        case 'RESET_MONOPOLY':
          next = resetMonopolyMatch(current, actorId);
          break;
        case 'ROLL_DICE':
          next = rollDiceAndMove(current, actorId);
          break;
        case 'BUY_PROPERTY':
          next = buyProperty(current, actorId);
          break;
        case 'BUILD_HOUSE':
          next = buildHouse(current, actorId, payload.tileId);
          break;
        case 'END_TURN':
          next = endTurn(current, actorId);
          break;
        case 'DECLARE_BANKRUPTCY':
          next = declareBankruptcy(current, actorId);
          break;
        case 'ROLL_TASK_DICE':
          next = rollTaskDice(current, actorId, payload.indices);
          break;
        case 'CONFIGURE_WHEEL':
          next = configureWheel(current, actorId, payload);
          break;
        case 'SPIN_WHEEL':
          next = spinTaskWheel(current, actorId);
          break;
        case 'COMPLETE_CHALLENGE':
          next = completeChallenge(current, actorId, payload.source);
          break;
        case 'CHAT':
          next = addChatMessage(current, actorId, payload.text || '');
          break;
        default:
          break;
      }

      if (next !== current) {
        updateAndSyncState(next);
      }
    },
    [updateAndSyncState]
  );

  useEffect(() => {
    const manager = new PeerManager();
    peerRef.current = manager;

    manager.setHandlers({
      onReady: () => {
        setConnectionStatus('connected');
        setErrorMessage('');
      },
      onMessage: (message) => {
        if (!message) return;

        if (roleRef.current === 'host') {
          if (message.type === 'JOIN_REQUEST' && message.player) {
            const next = addPlayerToGame(stateRef.current, message.player);
            updateAndSyncState(next);
          } else if (message.type === 'ACTION_REQUEST') {
            applyHostAction(message.actionType, message.senderId, message.payload);
          }
        } else if (roleRef.current === 'guest') {
          if (message.type === 'STATE_SYNC' && message.state) {
            stateRef.current = message.state;
            setGameState(message.state);
          }
        }
      },
      onPeerDisconnect: (disconnectedPlayerId) => {
        if (roleRef.current === 'host' && stateRef.current) {
          const next = markPlayerDisconnected(stateRef.current, disconnectedPlayerId);
          updateAndSyncState(next);
        }
      },
      onError: (msg) => {
        setErrorMessage(msg);
        setConnectionStatus('error');
      },
    });

    return () => {
      manager.cleanup();
    };
  }, [applyHostAction, updateAndSyncState]);

  const createSession = useCallback(
    (playerName, mode = 'webrtc', initialGame = 'monopoly') => {
      const cleanName = playerName.trim() || 'Host Player';
      const sessionId = generateSessionId();
      const initial = createInitialGameState(
        sessionId,
        { id: localPlayerId, name: cleanName },
        mode,
        initialGame
      );

      roleRef.current = 'host';
      setRole('host');
      stateRef.current = initial;
      setGameState(initial);
      setErrorMessage('');
      setConnectionStatus('connecting');

      peerRef.current?.startHost({
        sessionId,
        playerId: localPlayerId,
        mode,
      });

      return sessionId;
    },
    [localPlayerId]
  );

  const joinSession = useCallback(
    (rawSessionId, playerName, mode = 'webrtc') => {
      const sessionId = rawSessionId.trim().toUpperCase();
      const cleanName = playerName.trim() || 'Player';
      if (!sessionId) {
        setErrorMessage('Please enter a valid Session ID.');
        return;
      }

      roleRef.current = 'guest';
      setRole('guest');
      stateRef.current = null;
      setGameState(null);
      setErrorMessage('');
      setConnectionStatus('connecting');

      peerRef.current?.joinSession({
        sessionId,
        playerId: localPlayerId,
        playerName: cleanName,
        mode,
      });
    },
    [localPlayerId]
  );

  const dispatchAction = useCallback(
    (actionType, payload = {}) => {
      if (roleRef.current === 'host') {
        applyHostAction(actionType, localPlayerId, payload);
      } else if (roleRef.current === 'guest') {
        peerRef.current?.sendToHost({
          type: 'ACTION_REQUEST',
          actionType,
          payload,
        });
      }
    },
    [applyHostAction, localPlayerId]
  );

  const leaveSession = useCallback(() => {
    peerRef.current?.cleanup();
    roleRef.current = null;
    stateRef.current = null;
    setRole(null);
    setGameState(null);
    setConnectionStatus('idle');
    setErrorMessage('');
  }, []);

  return {
    localPlayerId,
    role,
    connectionStatus,
    errorMessage,
    gameState,
    createSession,
    joinSession,
    leaveSession,
    startGame: (gameId) => dispatchAction('START_GAME', { gameId }),
    switchGame: (gameId) => dispatchAction('SWITCH_GAME', { gameId }),
    resetMonopoly: () => dispatchAction('RESET_MONOPOLY'),
    rollDice: () => dispatchAction('ROLL_DICE'),
    buyProperty: () => dispatchAction('BUY_PROPERTY'),
    buildHouse: (tileId) => dispatchAction('BUILD_HOUSE', { tileId }),
    endTurn: () => dispatchAction('END_TURN'),
    declareBankruptcy: () => dispatchAction('DECLARE_BANKRUPTCY'),
    rollTaskDice: (indices) => dispatchAction('ROLL_TASK_DICE', { indices }),
    configureWheel: (config) => dispatchAction('CONFIGURE_WHEEL', config),
    spinWheel: () => dispatchAction('SPIN_WHEEL'),
    completeChallenge: (source) => dispatchAction('COMPLETE_CHALLENGE', { source }),
    sendChat: (text) => dispatchAction('CHAT', { text }),
  };
}
