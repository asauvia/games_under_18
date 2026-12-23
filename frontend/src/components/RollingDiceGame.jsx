import { CheckCircle2, ExternalLink } from 'lucide-react';

export default function RollingDiceGame({ onCompleteChallenge }) {
  return (
    <div className="cute-card flex flex-col overflow-hidden rounded-3xl p-4 sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-xl font-black tracking-tight text-slate-800 sm:text-2xl">
            🎲 Rolling <span className="text-violet-500">Dice</span>
          </h2>
          <p className="text-xs font-semibold text-slate-500">
            Exact original 3D physics Rolling Dice integrated directly inside frontend
          </p>
        </div>

        <div className="flex items-center gap-2">
          {onCompleteChallenge && (
            <button
              type="button"
              onClick={() => onCompleteChallenge('3D Dice Challenge')}
              className="cute-btn-mint inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-black text-white transition"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Completed (+10 pts)
            </button>
          )}
          <a
            href="/rolling-dice/index.html"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 rounded-full border-2 border-pink-100 bg-white px-3 py-2 text-xs font-extrabold text-slate-600 transition hover:border-pink-300 hover:text-pink-600"
            title="Open Rolling Dice in full tab"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Full Tab</span>
          </a>
        </div>
      </div>

      <iframe
        src="/rolling-dice/index.html"
        title="Rolling Dice"
        className="h-[680px] w-full rounded-2xl border-2 border-pink-100 bg-[#fff7fb] shadow-inner"
      />
    </div>
  );
}
