import { BOARD_TILES, GROUP_COLORS } from '../constants/boardData.js';
import { ArrowRight, Dices, Home, ShoppingBag, Trophy } from 'lucide-react';

function getTileGridPosition(index) {
  if (index <= 10) return { gridRow: 11, gridColumn: 11 - index };
  if (index <= 19) return { gridRow: 11 - (index - 10), gridColumn: 1 };
  if (index <= 30) return { gridRow: 1, gridColumn: 1 + (index - 20) };
  return { gridRow: 1 + (index - 30), gridColumn: 11 };
}

export default function GameBoard({
  gameState,
  localPlayerId,
  onRollDice,
  onBuyProperty,
  onEndTurn,
  onBuildHouse,
}) {
  const currentPlayer = gameState.players[gameState.currentTurnIndex];
  const isMyTurn = currentPlayer?.id === localPlayerId && !currentPlayer?.bankrupt;
  const pendingTile =
    gameState.pendingPurchaseTileId !== null
      ? BOARD_TILES[gameState.pendingPurchaseTileId]
      : null;

  const winner = gameState.winnerId
    ? gameState.players.find((p) => p.id === gameState.winnerId)
    : null;

  return (
    <div className="w-full overflow-x-auto pb-2">
      <div className="cute-card mx-auto grid aspect-square min-w-[680px] max-w-[820px] grid-cols-11 grid-rows-11 gap-1 rounded-3xl p-2.5">
        {BOARD_TILES.map((tile) => {
          const pos = getTileGridPosition(tile.id);
          const groupStyle = tile.group ? GROUP_COLORS[tile.group] : null;
          const propState = gameState.properties[tile.id];
          const owner = propState
            ? gameState.players.find((p) => p.id === propState.ownerId)
            : null;
          const playersHere = gameState.players.filter(
            (p) => !p.bankrupt && p.position === tile.id
          );
          const canBuildHere =
            isMyTurn &&
            tile.type === 'property' &&
            owner?.id === localPlayerId &&
            (propState?.houses || 0) < 4 &&
            currentPlayer.cash >= tile.houseCost;

          return (
            <div
              key={tile.id}
              style={pos}
              onClick={() => {
                if (canBuildHere) onBuildHouse(tile.id);
              }}
              title={
                canBuildHere
                  ? `Click to build house on ${tile.name} ($${tile.houseCost})`
                  : tile.name
              }
              className={`relative flex flex-col justify-between overflow-hidden rounded-xl border-2 bg-[#fffdf9] p-1 text-[9px] leading-tight transition ${
                canBuildHere
                  ? 'cursor-pointer border-emerald-400 bg-emerald-50/40 hover:scale-[1.03]'
                  : 'border-pink-100/90'
              }`}
            >
              {groupStyle ? (
                <div className={`h-2 w-full rounded-md ${groupStyle.bar}`} />
              ) : (
                <div className="h-1 w-full" />
              )}

              <div className="my-auto px-0.5 text-center font-extrabold text-slate-700 line-clamp-2">
                {tile.name}
              </div>

              <div className="flex items-center justify-between gap-0.5 px-0.5 text-[8px] font-bold text-slate-400">
                {tile.price > 0 ? <span>${tile.price}</span> : <span />}
                <div className="flex items-center gap-0.5">
                  {propState?.houses > 0 && (
                    <span className="flex items-center font-extrabold text-emerald-600">
                      <Home className="h-2.5 w-2.5" />
                      {propState.houses}
                    </span>
                  )}
                  {owner && (
                    <span
                      className="h-2.5 w-2.5 rounded-full border border-white shadow-sm"
                      style={{ backgroundColor: owner.token.color }}
                      title={`Owned by ${owner.name}`}
                    />
                  )}
                </div>
              </div>

              {playersHere.length > 0 && (
                <div className="absolute inset-x-0.5 top-2.5 flex flex-wrap justify-center gap-0.5">
                  {playersHere.map((p) => (
                    <span
                      key={p.id}
                      className={`flex h-5 w-5 items-center justify-center rounded-full border-2 border-white text-[11px] shadow-md ${p.token.bg}`}
                      title={p.name}
                    >
                      {p.token.emoji}
                    </span>
                  ))}
                </div>
              )}
            </div>
          );
        })}

        {/* Cozy Pastel Center Console */}
        <div className="col-start-2 col-end-11 row-start-2 row-end-11 flex flex-col items-center justify-between rounded-2xl border-2 border-pink-100 bg-gradient-to-br from-[#fff5f9] via-[#fffdf8] to-[#f4f0ff] p-5 text-center">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-pink-100 px-3 py-1 text-[11px] font-extrabold text-pink-600">
              Room <span className="font-mono font-black">{gameState.sessionId}</span>
            </div>
            <h2 className="mt-2 text-2xl font-black tracking-tight text-slate-800 sm:text-3xl">
              🎩 CMU Monopoly
            </h2>
          </div>

          {winner ? (
            <div className="my-auto flex flex-col items-center gap-3 rounded-3xl border-2 border-amber-200 bg-amber-50 p-6 shadow-sm">
              <Trophy className="h-10 w-10 text-amber-500" />
              <div className="text-xl font-black text-slate-800">
                {winner.token.emoji} {winner.name} Wins! 🎉
              </div>
              <p className="text-xs font-bold text-amber-700">
                Final Cash: ${winner.cash.toLocaleString()}
              </p>
            </div>
          ) : (
            <div className="my-auto flex w-full max-w-sm flex-col items-center gap-4">
              {currentPlayer && (
                <div className="flex items-center gap-3 rounded-2xl border-2 border-pink-100 bg-white px-4 py-2.5 shadow-sm">
                  <span
                    className={`flex h-9 w-9 items-center justify-center rounded-2xl text-lg text-white ${currentPlayer.token.bg}`}
                  >
                    {currentPlayer.token.emoji}
                  </span>
                  <div className="text-left">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Current Turn
                    </div>
                    <div className="text-sm font-black text-slate-800">
                      {currentPlayer.name} {isMyTurn ? '(Your Turn!)' : ''}
                    </div>
                  </div>
                </div>
              )}

              {gameState.lastDice && (
                <div className="flex items-center gap-3">
                  {gameState.lastDice.map((val, i) => (
                    <div
                      key={i}
                      className="flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-pink-200 bg-white text-xl font-black text-pink-600 shadow-sm"
                    >
                      {val}
                    </div>
                  ))}
                </div>
              )}

              {gameState.lastEvent && (
                <p className="rounded-2xl border border-purple-100 bg-white/90 px-4 py-2 text-xs font-bold text-slate-600 shadow-xs">
                  {gameState.lastEvent}
                </p>
              )}

              {isMyTurn ? (
                <div className="flex flex-wrap items-center justify-center gap-2.5">
                  {!gameState.hasRolled && (
                    <button
                      type="button"
                      onClick={onRollDice}
                      className="cute-btn-mint inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-black text-white transition"
                    >
                      <Dices className="h-4 w-4" />
                      Roll Dice
                    </button>
                  )}

                  {pendingTile && (
                    <button
                      type="button"
                      onClick={onBuyProperty}
                      className="cute-btn-pink inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-black text-white transition"
                    >
                      <ShoppingBag className="h-4 w-4" />
                      Buy {pendingTile.name} (${pendingTile.price})
                    </button>
                  )}

                  {gameState.hasRolled && (
                    <button
                      type="button"
                      onClick={onEndTurn}
                      className="inline-flex items-center gap-2 rounded-full border-2 border-purple-200 bg-white px-5 py-2.5 text-sm font-extrabold text-purple-700 shadow-sm transition hover:bg-purple-50"
                    >
                      End Turn
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ) : (
                <p className="text-xs font-bold text-slate-400">
                  Waiting for {currentPlayer?.name} to play...
                </p>
              )}
            </div>
          )}

          <p className="text-[11px] font-semibold text-slate-400">
            💡 Tip: Click any property you own on your turn to build a house!
          </p>
        </div>
      </div>
    </div>
  );
}
