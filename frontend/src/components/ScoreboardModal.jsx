import { Award, CheckCircle2, Dices, RotateCw, Trophy, X } from 'lucide-react';

export default function ScoreboardModal({ gameState, localPlayerId, onClose }) {
  const sortedPlayers = [...gameState.players].sort(
    (a, b) => (b.stats?.score || 0) - (a.stats?.score || 0) || b.cash - a.cash
  );

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-pink-950/30 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="cute-card w-full max-w-2xl rounded-3xl p-6">
        <div className="flex items-center justify-between border-b-2 border-pink-100 pb-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-amber-100 text-amber-500">
              <Trophy className="h-5 w-5" />
            </span>
            <h2 className="text-lg font-black text-slate-800">
              Session Scoreboard & Profiles
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-slate-400 hover:bg-pink-50 hover:text-pink-600"
            aria-label="Close scoreboard"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 space-y-2.5">
          {sortedPlayers.map((p, idx) => {
            const stats = p.stats || {};
            return (
              <div
                key={p.id}
                className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 p-3.5 ${
                  p.id === localPlayerId
                    ? 'border-pink-300 bg-pink-50/70'
                    : 'border-pink-100 bg-white'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="w-5 text-center font-mono text-sm font-black text-pink-400">
                    #{idx + 1}
                  </span>
                  <span
                    className={`flex h-9 w-9 items-center justify-center rounded-2xl text-base text-white ${p.token.bg}`}
                  >
                    {p.token.emoji}
                  </span>
                  <div>
                    <div className="flex items-center gap-2 text-sm font-extrabold text-slate-800">
                      {p.name}
                      {p.isHost && (
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-extrabold text-amber-700">
                          👑 Host
                        </span>
                      )}
                    </div>
                    <div className="text-xs font-semibold text-slate-400">
                      Monopoly Cash: ${p.cash.toLocaleString()}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-slate-600">
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-amber-700">
                    <Award className="h-3.5 w-3.5 text-amber-500" />
                    {stats.monopolyWins || 0} wins
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2.5 py-1 text-sky-700">
                    <Dices className="h-3.5 w-3.5 text-sky-500" />
                    {stats.diceRolls || 0} rolls
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-purple-50 px-2.5 py-1 text-purple-700">
                    <RotateCw className="h-3.5 w-3.5 text-purple-500" />
                    {stats.wheelSpins || 0} spins
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                    {stats.tasksCompleted || 0} tasks
                  </span>
                  <span className="rounded-full bg-pink-500 px-3 py-1 font-mono font-black text-white">
                    {stats.score || 0} pts
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
