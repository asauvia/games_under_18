import { useCallback, useState } from 'react';
import { Check, Copy, LogOut, Trophy, Wifi } from 'lucide-react';
import ActivityLog from './components/ActivityLog.jsx';
import GameBoard from './components/GameBoard.jsx';
import Lobby from './components/Lobby.jsx';
import PlayerSidebar from './components/PlayerSidebar.jsx';
import RollingDiceGame from './components/RollingDiceGame.jsx';
import ScoreboardModal from './components/ScoreboardModal.jsx';
import WheelOfTasksGame from './components/WheelOfTasksGame.jsx';
import { TASK_DICE } from './constants/diceTasks.js';
import { WHEEL_TASKS } from './constants/wheelTasks.js';
import { useMultiplayerGame } from './hooks/useMultiplayerGame.js';

const GAMES = [
  { id: 'monopoly', label: 'CMU Monopoly', icon: '🎩' },
  { id: 'dice', label: '3D Rolling Dice', icon: '🎲' },
  { id: 'wheel', label: 'Wheel of Tasks', icon: '🎡' },
];

function buildLocalSlices(level, segments, lastTask) {
  const pool = (WHEEL_TASKS[level] || WHEEL_TASKS.easy)
    .filter((t) => !lastTask || t[1] !== lastTask[1])
    .slice()
    .sort(() => Math.random() - 0.5);
  return pool.slice(0, segments);
}

export default function App() {
  const {
    localPlayerId,
    role,
    connectionStatus,
    errorMessage,
    gameState,
    createSession,
    joinSession,
    leaveSession,
    startGame,
    switchGame,
    rollDice,
    buyProperty,
    buildHouse,
    endTurn,
    declareBankruptcy,
    rollTaskDice,
    configureWheel,
    spinWheel,
    completeChallenge,
    sendChat,
  } = useMultiplayerGame();

  const [copiedId, setCopiedId] = useState(false);
  const [showScoreboard, setShowScoreboard] = useState(false);
  const [soloTab, setSoloTab] = useState('monopoly'); // 'monopoly' | 'dice' | 'wheel'

  // Local solo state so Rolling Dice & Wheel of Tasks work immediately without needing a session
  const [soloDiceState, setSoloDiceState] = useState({
    rollId: 0,
    rolledBy: 'solo',
    rolledByName: 'You',
    indices: [0, 0, 0],
    parts: null,
  });

  const [soloWheelState, setSoloWheelState] = useState(() => ({
    level: 'easy',
    segments: 10,
    speed: 1,
    spinId: 0,
    spunBy: 'solo',
    spunByName: 'You',
    slices: buildLocalSlices('easy', 10, null),
    winnerIndex: -1,
    lastTask: null,
  }));

  const [soloScore, setSoloScore] = useState(0);

  const handleSoloRollDice = useCallback((indices) => {
    const parts = TASK_DICE.map((die, idx) => {
      const raw = die.tasks[indices[idx]];
      return raw.split(' ').slice(1).join(' ');
    });
    setSoloDiceState((prev) => ({
      ...prev,
      rollId: prev.rollId + 1,
      indices,
      parts,
    }));
  }, []);

  const handleSoloConfigureWheel = useCallback((config) => {
    setSoloWheelState((prev) => {
      const level = config.level || prev.level;
      const segments = Number(config.segments || prev.segments);
      const speed = Number(config.speed || prev.speed);
      return {
        ...prev,
        level,
        segments,
        speed,
        slices: buildLocalSlices(level, segments, prev.lastTask),
        winnerIndex: -1,
      };
    });
  }, []);

  const handleSoloSpinWheel = useCallback(() => {
    setSoloWheelState((prev) => {
      const slices = buildLocalSlices(prev.level, prev.segments, prev.lastTask);
      const winnerIndex = Math.floor(Math.random() * prev.segments);
      return {
        ...prev,
        spinId: prev.spinId + 1,
        slices,
        winnerIndex,
        lastTask: slices[winnerIndex],
      };
    });
  }, []);

  const handleSoloComplete = useCallback(() => {
    setSoloScore((s) => s + 10);
  }, []);

  const copySessionId = async () => {
    if (!gameState?.sessionId) return;
    try {
      await navigator.clipboard.writeText(gameState.sessionId);
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  const inActiveGame = gameState && gameState.phase !== 'lobby';
  const isHost = role === 'host';
  const activeTab = inActiveGame ? gameState.activeGame : soloTab;

  return (
    <div className="min-h-screen text-slate-800">
      {/* Cute Pastel Top Bar */}
      <header className="sticky top-0 z-20 border-b-2 border-pink-100 bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex min-h-16 max-w-[1440px] flex-wrap items-center justify-between gap-2 px-4 py-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-br from-pink-400 to-violet-400 text-lg text-white shadow-sm">
              ✨
            </span>
            <div>
              <span className="text-lg font-black tracking-tight text-slate-800">
                CMU Party Hub
              </span>
              <span className="ml-2 hidden rounded-full bg-pink-100 px-2.5 py-0.5 text-[11px] font-bold text-pink-600 sm:inline-block">
                Cozy P2P
              </span>
            </div>
          </div>

          {/* Always-visible Game Switcher */}
          <nav className="flex items-center gap-1 rounded-full border-2 border-purple-100 bg-purple-50/70 p-1">
            {GAMES.map((g) => {
              const active = activeTab === g.id;
              const disabledInMp = inActiveGame && !isHost && !active;
              return (
                <button
                  key={g.id}
                  type="button"
                  disabled={disabledInMp}
                  onClick={() => {
                    if (inActiveGame) {
                      if (isHost) switchGame(g.id);
                    } else {
                      setSoloTab(g.id);
                    }
                  }}
                  title={
                    inActiveGame && !isHost
                      ? 'Only the host can switch games in a session'
                      : `Open ${g.label}`
                  }
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-extrabold transition ${
                    active
                      ? 'bg-white text-pink-600 shadow-sm ring-1 ring-pink-200'
                      : disabledInMp
                      ? 'cursor-default text-slate-400'
                      : 'text-slate-500 hover:bg-white/60 hover:text-slate-800'
                  }`}
                >
                  <span>{g.icon}</span>
                  <span className="hidden md:inline">{g.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-2">
            {!inActiveGame && soloScore > 0 && (
              <span className="rounded-full border-2 border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-extrabold text-amber-700">
                ⭐ {soloScore} pts
              </span>
            )}

            {gameState && (
              <>
                <button
                  type="button"
                  onClick={() => setShowScoreboard(true)}
                  className="inline-flex items-center gap-1.5 rounded-full border-2 border-amber-200 bg-amber-50 px-3.5 py-1.5 text-xs font-extrabold text-amber-700 transition hover:bg-amber-100"
                >
                  <Trophy className="h-3.5 w-3.5 text-amber-500" />
                  <span className="hidden sm:inline">Scoreboard</span>
                </button>

                <button
                  type="button"
                  onClick={copySessionId}
                  className="inline-flex items-center gap-1.5 rounded-full border-2 border-emerald-200 bg-emerald-50 px-3.5 py-1.5 text-xs font-bold text-emerald-700 transition hover:bg-emerald-100"
                  title="Copy Session ID"
                >
                  <Wifi className="h-3.5 w-3.5 text-emerald-500" />
                  <span className="font-mono font-black tracking-wider">
                    {gameState.sessionId}
                  </span>
                  {copiedId ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="h-3.5 w-3.5 text-emerald-500/70" />
                  )}
                </button>

                {inActiveGame && (
                  <button
                    type="button"
                    onClick={leaveSession}
                    className="inline-flex items-center gap-1.5 rounded-full border-2 border-rose-200 bg-rose-50 px-3.5 py-1.5 text-xs font-bold text-rose-600 transition hover:bg-rose-100"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Leave</span>
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      {!inActiveGame ? (
        soloTab === 'dice' ? (
          <main className="mx-auto max-w-3xl px-4 py-8">
            <RollingDiceGame
              gameState={{ diceState: soloDiceState }}
              onRollTaskDice={handleSoloRollDice}
              onCompleteChallenge={handleSoloComplete}
            />
          </main>
        ) : soloTab === 'wheel' ? (
          <main className="mx-auto max-w-3xl px-4 py-8">
            <WheelOfTasksGame
              gameState={{ wheelState: soloWheelState }}
              onConfigureWheel={handleSoloConfigureWheel}
              onSpinWheel={handleSoloSpinWheel}
              onCompleteChallenge={handleSoloComplete}
            />
          </main>
        ) : (
          <Lobby
            localPlayerId={localPlayerId}
            role={role}
            connectionStatus={connectionStatus}
            errorMessage={errorMessage}
            gameState={gameState}
            onCreateSession={createSession}
            onJoinSession={joinSession}
            onStartGame={startGame}
            onLeaveSession={leaveSession}
          />
        )
      ) : (
        <main className="mx-auto grid max-w-[1440px] grid-cols-1 gap-4 p-4 lg:grid-cols-12">
          <section className="order-2 lg:order-1 lg:col-span-3">
            <PlayerSidebar
              gameState={gameState}
              localPlayerId={localPlayerId}
              onBuildHouse={buildHouse}
              onDeclareBankruptcy={declareBankruptcy}
            />
          </section>

          <section className="order-1 lg:order-2 lg:col-span-6">
            {gameState.activeGame === 'monopoly' && (
              <GameBoard
                gameState={gameState}
                localPlayerId={localPlayerId}
                onRollDice={rollDice}
                onBuyProperty={buyProperty}
                onEndTurn={endTurn}
                onBuildHouse={buildHouse}
              />
            )}

            {gameState.activeGame === 'dice' && (
              <RollingDiceGame
                gameState={gameState}
                onRollTaskDice={rollTaskDice}
                onCompleteChallenge={completeChallenge}
              />
            )}

            {gameState.activeGame === 'wheel' && (
              <WheelOfTasksGame
                gameState={gameState}
                onConfigureWheel={configureWheel}
                onSpinWheel={spinWheel}
                onCompleteChallenge={completeChallenge}
              />
            )}
          </section>

          <section className="order-3 lg:col-span-3">
            <ActivityLog gameState={gameState} onSendChat={sendChat} />
          </section>
        </main>
      )}

      {showScoreboard && gameState && (
        <ScoreboardModal
          gameState={gameState}
          localPlayerId={localPlayerId}
          onClose={() => setShowScoreboard(false)}
        />
      )}
    </div>
  );
}
