import { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Globe,
  Laptop,
  Link2,
  LogOut,
  Play,
  PlusCircle,
  Sparkles,
  Users,
  Wifi,
} from 'lucide-react';
import { MIN_PLAYERS, MAX_PLAYERS } from '../constants/boardData.js';

export default function Lobby({
  localPlayerId,
  role,
  connectionStatus,
  errorMessage,
  gameState,
  onCreateSession,
  onJoinSession,
  onStartGame,
  onLeaveSession,
}) {
  const [playerName, setPlayerName] = useState('');
  const [joinCode, setJoinCode] = useState('');
  const [mode, setMode] = useState('webrtc');
  const [selectedGame, setSelectedGame] = useState('monopoly');
  const [copiedType, setCopiedType] = useState(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sessionParam = params.get('session');
    const modeParam = params.get('mode');
    if (sessionParam) {
      setJoinCode(sessionParam.toUpperCase());
    }
    if (modeParam === 'local' || modeParam === 'webrtc') {
      setMode(modeParam);
    }
  }, []);

  const copyText = async (text, type) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedType(type);
      setTimeout(() => setCopiedType(null), 2000);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  // Waiting Room View
  if (gameState && gameState.phase === 'lobby') {
    const shareUrl = `${window.location.origin}${window.location.pathname}?session=${gameState.sessionId}&mode=${gameState.transportMode}`;
    const isHost = role === 'host';
    const canStart = isHost && gameState.players.length >= MIN_PLAYERS;

    return (
      <div className="mx-auto flex min-h-[calc(100vh-4.5rem)] max-w-3xl flex-col justify-center px-4 py-8">
        <div className="cute-card rounded-3xl p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-pink-100 pb-6">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3.5 py-1 text-xs font-extrabold text-emerald-700">
                <Wifi className="h-3.5 w-3.5" />
                {gameState.transportMode === 'webrtc'
                  ? 'WebRTC P2P Room'
                  : 'Local Tabs Room'}
              </div>
              <h1 className="mt-3 text-2xl font-black tracking-tight text-slate-800 sm:text-3xl">
                Cozy Waiting Room ✨
              </h1>
              <p className="mt-1 text-sm font-medium text-slate-500">
                Share this Session ID with your friends so everyone can hop in!
              </p>
            </div>

            <button
              type="button"
              onClick={onLeaveSession}
              className="inline-flex items-center gap-1.5 rounded-full border-2 border-rose-200 bg-rose-50 px-4 py-2 text-xs font-extrabold text-rose-600 transition hover:bg-rose-100"
            >
              <LogOut className="h-3.5 w-3.5" />
              Leave
            </button>
          </div>

          {/* Session ID & Invite Link */}
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border-2 border-emerald-100 bg-emerald-50/60 p-4">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-700">
                Session ID
              </span>
              <div className="mt-2 flex items-center justify-between gap-2">
                <code className="font-mono text-2xl font-black tracking-widest text-emerald-600">
                  {gameState.sessionId}
                </code>
                <button
                  type="button"
                  onClick={() => copyText(gameState.sessionId, 'id')}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-extrabold text-emerald-700 shadow-sm ring-1 ring-emerald-200 transition hover:bg-emerald-50"
                >
                  {copiedType === 'id' ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-500" />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy ID
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="rounded-2xl border-2 border-violet-100 bg-violet-50/60 p-4">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-violet-700">
                Direct Invite Link
              </span>
              <div className="mt-2 flex items-center justify-between gap-2">
                <span className="truncate text-xs font-medium text-slate-500">{shareUrl}</span>
                <button
                  type="button"
                  onClick={() => copyText(shareUrl, 'link')}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-extrabold text-violet-700 shadow-sm ring-1 ring-violet-200 transition hover:bg-violet-50"
                >
                  {copiedType === 'link' ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-500" />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Link2 className="h-3.5 w-3.5" />
                      Copy Link
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Connected Players */}
          <div className="mt-6">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-sm font-extrabold text-slate-700">
                <Users className="h-4 w-4 text-pink-500" />
                Players ({gameState.players.length}/{MAX_PLAYERS})
              </h2>
              <span className="text-xs font-semibold text-slate-400">
                Min {MIN_PLAYERS} players to start
              </span>
            </div>

            <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
              {gameState.players.map((player) => (
                <div
                  key={player.id}
                  className="flex items-center justify-between rounded-2xl border-2 border-pink-100 bg-white px-4 py-3 shadow-sm"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`flex h-10 w-10 items-center justify-center rounded-2xl text-xl text-white shadow-sm ${player.token.bg}`}
                    >
                      {player.token.emoji}
                    </span>
                    <div>
                      <div className="flex items-center gap-2 text-sm font-extrabold text-slate-800">
                        {player.name}
                        {player.id === localPlayerId && (
                          <span className="rounded-full bg-pink-100 px-2 py-0.5 text-[10px] font-extrabold text-pink-600">
                            You
                          </span>
                        )}
                      </div>
                      <span className="text-xs font-semibold text-slate-400">
                        {player.token.name}
                      </span>
                    </div>
                  </div>
                  {player.isHost && (
                    <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-extrabold text-amber-700">
                      👑 Host
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Game Picker & Start Button */}
          <div className="mt-8 flex flex-col gap-4 border-t-2 border-pink-100 pt-6">
            {isHost ? (
              <>
                <div>
                  <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                    Pick Starting Game (switchable anytime!)
                  </span>
                  <div className="mt-2 grid grid-cols-3 gap-2.5">
                    {[
                      { id: 'monopoly', label: '🎩 CMU Monopoly' },
                      { id: 'dice', label: '🎲 3D Rolling Dice' },
                      { id: 'wheel', label: '🎡 Wheel of Tasks' },
                    ].map((g) => (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => setSelectedGame(g.id)}
                        className={`rounded-2xl border-2 px-3 py-2.5 text-xs font-extrabold transition ${
                          selectedGame === g.id
                            ? 'border-pink-400 bg-pink-50 text-pink-600 shadow-sm'
                            : 'border-slate-100 bg-slate-50 text-slate-500 hover:border-pink-200 hover:text-slate-700'
                        }`}
                      >
                        {g.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex flex-col items-center justify-between gap-4 pt-2 sm:flex-row">
                  <p className="text-xs font-semibold text-slate-500">
                    {canStart
                      ? 'Everyone is ready! Let’s play 🎉'
                      : 'Waiting for at least 1 more friend to join...'}
                  </p>
                  <button
                    type="button"
                    disabled={!canStart}
                    onClick={() => onStartGame(selectedGame)}
                    className="cute-btn-mint inline-flex w-full items-center justify-center gap-2 rounded-full px-7 py-3 text-sm font-black text-white transition disabled:cursor-not-allowed disabled:opacity-45 sm:w-auto"
                  >
                    <Play className="h-4 w-4 fill-current" />
                    Start Multiplayer Game
                  </button>
                </div>
              </>
            ) : (
              <div className="flex w-full items-center justify-center gap-2 py-2 text-sm font-bold text-pink-600">
                <span className="h-2.5 w-2.5 animate-ping rounded-full bg-pink-400" />
                Waiting for the host to start the fun...
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Entry Screen
  return (
    <div className="mx-auto flex min-h-[calc(100vh-4.5rem)] max-w-4xl flex-col justify-center px-4 py-10">
      <div className="mb-8 text-center">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-pink-100 px-4 py-1.5 text-xs font-extrabold text-pink-600 shadow-sm">
          <Sparkles className="h-3.5 w-3.5" />
          Frontend-Only P2P Party Games
        </div>
        <h1 className="mt-4 text-4xl font-black tracking-tight text-slate-800 sm:text-5xl">
          CMU <span className="bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 bg-clip-text text-transparent">Party Hub</span>
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-sm font-semibold text-slate-500 sm:text-base">
          Play CMU Monopoly, 3D Rolling Dice, and Wheel of Tasks together in real time —
          just share a Session ID!
        </p>
      </div>

      {/* Name & Connection Mode */}
      <div className="cute-card mb-6 rounded-3xl p-5 sm:p-6">
        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label
              htmlFor="player-name"
              className="block text-xs font-extrabold uppercase tracking-wider text-slate-500"
            >
              Your Cute Nickname
            </label>
            <input
              id="player-name"
              type="text"
              maxLength={20}
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              placeholder="e.g. MochiCat"
              className="mt-2 w-full rounded-2xl border-2 border-pink-100 bg-white px-4 py-2.5 text-sm font-bold text-slate-800 placeholder-slate-400 focus:border-pink-400 focus:outline-none"
            />
          </div>

          <div>
            <span className="block text-xs font-extrabold uppercase tracking-wider text-slate-500">
              Connection Mode
            </span>
            <div className="mt-2 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setMode('webrtc')}
                className={`flex items-center justify-center gap-2 rounded-2xl border-2 px-3 py-2.5 text-xs font-extrabold transition ${
                  mode === 'webrtc'
                    ? 'border-emerald-400 bg-emerald-50 text-emerald-700'
                    : 'border-slate-100 bg-white text-slate-500 hover:border-slate-200'
                }`}
              >
                <Globe className="h-4 w-4" />
                WebRTC P2P
              </button>
              <button
                type="button"
                onClick={() => setMode('local')}
                className={`flex items-center justify-center gap-2 rounded-2xl border-2 px-3 py-2.5 text-xs font-extrabold transition ${
                  mode === 'local'
                    ? 'border-violet-400 bg-violet-50 text-violet-700'
                    : 'border-slate-100 bg-white text-slate-500 hover:border-slate-200'
                }`}
              >
                <Laptop className="h-4 w-4" />
                Local Tabs
              </button>
            </div>
            <p className="mt-1.5 text-[11px] font-semibold text-slate-400">
              {mode === 'webrtc'
                ? 'Play across different devices & browsers via WebRTC.'
                : 'Play across tabs in this browser offline.'}
            </p>
          </div>
        </div>
      </div>

      {errorMessage && (
        <div className="mb-6 rounded-2xl border-2 border-rose-200 bg-rose-50 px-4 py-3 text-sm font-bold text-rose-600">
          {errorMessage}
        </div>
      )}

      {/* Host vs Join */}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="cute-card flex flex-col justify-between rounded-3xl p-6">
          <div>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600">
              <PlusCircle className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-xl font-black text-slate-800">Host a New Room</h2>
            <p className="mt-1.5 text-sm font-medium text-slate-500">
              Generate a unique Session ID and invite 2–6 friends to play all 3 games together!
            </p>
          </div>
          <button
            type="button"
            disabled={connectionStatus === 'connecting'}
            onClick={() => onCreateSession(playerName, mode)}
            className="cute-btn-mint mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-black text-white transition disabled:opacity-50"
          >
            {connectionStatus === 'connecting' && role === 'host'
              ? 'Creating Room...'
              : 'Create Session ✨'}
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onJoinSession(joinCode, playerName, mode);
          }}
          className="cute-card flex flex-col justify-between rounded-3xl p-6"
        >
          <div>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-pink-100 text-pink-600">
              <Users className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-xl font-black text-slate-800">Join a Friend</h2>
            <p className="mt-1.5 text-sm font-medium text-slate-500">
              Enter the 6-character Session ID from your host to jump right in.
            </p>
            <input
              type="text"
              maxLength={12}
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
              placeholder="Session ID (e.g. 7K4P9M)"
              className="mt-4 w-full rounded-2xl border-2 border-pink-100 bg-white px-4 py-2.5 font-mono text-sm font-bold uppercase tracking-widest text-slate-800 placeholder-slate-400 focus:border-pink-400 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={!joinCode.trim() || connectionStatus === 'connecting'}
            className="cute-btn-pink mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-black text-white transition disabled:cursor-not-allowed disabled:opacity-45"
          >
            {connectionStatus === 'connecting' && role === 'guest'
              ? 'Joining...'
              : 'Join Session 💖'}
          </button>
        </form>
      </div>
    </div>
  );
}
