import { AlertTriangle, Building2, Home } from 'lucide-react';
import { BOARD_TILES, GROUP_COLORS } from '../constants/boardData.js';

export default function PlayerSidebar({
  gameState,
  localPlayerId,
  onBuildHouse,
  onDeclareBankruptcy,
}) {
  const currentPlayer = gameState.players[gameState.currentTurnIndex];
  const isMyTurn = currentPlayer?.id === localPlayerId && !currentPlayer?.bankrupt;
  const localPlayer = gameState.players.find((p) => p.id === localPlayerId);

  const myProperties = Object.entries(gameState.properties)
    .filter(([, prop]) => prop.ownerId === localPlayerId)
    .map(([tileId, prop]) => ({
      tile: BOARD_TILES[Number(tileId)],
      ...prop,
    }));

  return (
    <div className="flex flex-col gap-4">
      {/* Players Card */}
      <div className="cute-card rounded-3xl p-4">
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-pink-500">
          Players ({gameState.players.length})
        </h3>
        <div className="mt-3 flex flex-col gap-2.5">
          {gameState.players.map((player, idx) => {
            const isCurrent =
              idx === gameState.currentTurnIndex &&
              gameState.phase === 'playing' &&
              gameState.activeGame === 'monopoly';
            const ownedCount = Object.values(gameState.properties).filter(
              (prop) => prop.ownerId === player.id
            ).length;

            return (
              <div
                key={player.id}
                className={`rounded-2xl border-2 p-3 transition ${
                  isCurrent
                    ? 'border-emerald-300 bg-emerald-50/70 shadow-sm'
                    : 'border-pink-100/80 bg-white'
                } ${player.bankrupt ? 'opacity-45' : ''}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`flex h-9 w-9 items-center justify-center rounded-2xl text-base text-white shadow-xs ${player.token.bg}`}
                    >
                      {player.token.emoji}
                    </span>
                    <div>
                      <div className="flex items-center gap-1.5 text-sm font-extrabold text-slate-800">
                        <span>{player.name}</span>
                        {player.id === localPlayerId && (
                          <span className="rounded-full bg-pink-100 px-2 py-0.5 text-[10px] font-extrabold text-pink-600">
                            You
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400">
                        <span
                          className={`inline-block h-2 w-2 rounded-full ${
                            player.connected ? 'bg-emerald-400' : 'bg-rose-400'
                          }`}
                        />
                        <span>{ownedCount} props</span>
                        {player.inJailTurns > 0 && (
                          <span className="text-amber-600">• In Jail</span>
                        )}
                        {player.bankrupt && (
                          <span className="text-rose-500">• Bankrupt</span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="text-right font-mono text-sm font-black text-emerald-600">
                    ${player.cash.toLocaleString()}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* My Properties Card */}
      <div className="cute-card rounded-3xl p-4">
        <h3 className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-violet-500">
          <Building2 className="h-3.5 w-3.5" />
          Your Properties ({myProperties.length})
        </h3>

        {myProperties.length === 0 ? (
          <p className="mt-3 text-xs font-semibold text-slate-400">
            No properties yet! Land on an unowned space in Monopoly to buy it.
          </p>
        ) : (
          <div className="thin-scrollbar mt-3 flex max-h-56 flex-col gap-2 overflow-y-auto pr-1">
            {myProperties.map(({ tile, houses }) => {
              const group = tile.group ? GROUP_COLORS[tile.group] : null;
              const canBuild =
                isMyTurn &&
                tile.type === 'property' &&
                houses < 4 &&
                localPlayer &&
                localPlayer.cash >= tile.houseCost;

              return (
                <div
                  key={tile.id}
                  className="flex items-center justify-between rounded-2xl border-2 border-pink-50 bg-white px-3 py-2 text-xs shadow-xs"
                >
                  <div className="flex items-center gap-2">
                    {group && <span className={`h-4 w-1.5 rounded-full ${group.bar}`} />}
                    <div>
                      <div className="font-extrabold text-slate-700">{tile.name}</div>
                      <div className="text-[10px] font-semibold text-slate-400">
                        Rent: ${Math.round(tile.rent * (1 + houses * 0.75))}
                        {houses > 0 ? ` • ${houses} 🏠` : ''}
                      </div>
                    </div>
                  </div>

                  {tile.type === 'property' && (
                    <button
                      type="button"
                      disabled={!canBuild}
                      onClick={() => onBuildHouse(tile.id)}
                      className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-extrabold text-emerald-700 transition hover:bg-emerald-200 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Home className="h-3 w-3" />
                      +${tile.houseCost}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {gameState.phase === 'playing' &&
          gameState.activeGame === 'monopoly' &&
          localPlayer &&
          !localPlayer.bankrupt && (
            <button
              type="button"
              onClick={onDeclareBankruptcy}
              className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-full border-2 border-rose-200 bg-rose-50 px-3 py-2 text-xs font-extrabold text-rose-600 transition hover:bg-rose-100"
            >
              <AlertTriangle className="h-3.5 w-3.5" />
              Declare Bankruptcy
            </button>
          )}
      </div>
    </div>
  );
}
