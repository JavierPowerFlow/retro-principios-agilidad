import { motion } from 'motion/react';
import { ConsolidatedBlock } from '../shared/principles';

interface ConsolidatedTowerProps {
  blocks: ConsolidatedBlock[];
  totalParticipants: number;
}

export function ConsolidatedTower({ blocks, totalParticipants }: ConsolidatedTowerProps) {
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E2E6F0] text-xs text-[#525F7F]">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-[#121C4E]">Prioridad más alta arriba (1°)</span>
          <span aria-hidden="true">·</span>
          <span>Prioridad menor abajo (12°)</span>
        </div>
        <div className="tabular-nums">
          Base consolidada: <strong className="text-[#121C4E]">{totalParticipants}</strong>{' '}
          {totalParticipants === 1 ? 'participante' : 'participantes'}
        </div>
      </div>

      <ol className="space-y-2.5" aria-label="Torre consolidada de los 12 principios de agilidad">
        {blocks.map((item, idx) => {
          const isTopThree = item.towerPosition <= 3;
          const supportPct =
            totalParticipants > 0
              ? Math.round((item.supportingVotes / totalParticipants) * 100)
              : 0;

          const prevBlock = idx > 0 ? blocks[idx - 1] : null;
          const isContinuingTie =
            item.isTied && prevBlock?.isTied && prevBlock.tieGroup === item.tieGroup;

          return (
            <motion.li
              key={item.principle.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: idx * 0.03 }}
              className={`rounded-xl border transition-colors ${
                isTopThree
                  ? 'bg-white border-[#D2006E]/35 shadow-xs'
                  : 'bg-[#F6F7FA] border-[#E2E6F0]'
              } ${isContinuingTie ? '-mt-1 border-t-dashed' : ''}`}
            >
              <div className="px-4 sm:px-5 py-3.5 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5">
                {/* Tower Position Rank */}
                <div className="flex items-center gap-3 sm:w-20 shrink-0">
                  <div
                    className={`w-10 h-10 rounded-lg flex items-center justify-center font-mono text-sm font-semibold tabular-nums shrink-0 ${
                      item.towerPosition === 1
                        ? 'bg-[#D2006E] text-white'
                        : isTopThree
                          ? 'bg-[#121C4E] text-white'
                          : 'bg-white text-[#121C4E] border border-[#E2E6F0]'
                    }`}
                  >
                    {String(item.towerPosition).padStart(2, '0')}°
                  </div>
                  <span className="sm:hidden font-mono text-xs font-semibold text-[#D2006E] tabular-nums">
                    Principio {item.principle.code}
                  </span>
                </div>

                {/* Principle Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                    <span className="hidden sm:inline font-mono text-xs font-semibold text-[#D2006E] tabular-nums">
                      {item.principle.code}
                    </span>
                    <h3 className="font-display text-base font-bold text-[#121C4E]">
                      {item.principle.title}
                    </h3>
                    {item.isTied && (
                      <span className="text-xs font-medium text-[#D2006E]">
                        · Empate en posición {item.consensusRank}° (ordenado por N° {item.principle.code})
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-[#525F7F] mt-0.5">{item.principle.subtitle}</p>
                </div>

                {/* Consensus Data */}
                <div className="sm:w-52 shrink-0 flex flex-col sm:items-end gap-1.5 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#E2E6F0]">
                  <div className="flex items-center gap-2 text-xs text-[#525F7F] tabular-nums">
                    {item.firstPlaceVotes > 0 ? (
                      <span className="font-semibold text-[#121C4E]">
                        {item.firstPlaceVotes} en 1° lugar
                      </span>
                    ) : (
                      <span>
                        {item.supportingVotes}/{totalParticipants} en Top {item.decidingDepth}
                      </span>
                    )}
                    <span aria-hidden="true">·</span>
                    <span>Prom. {item.averagePosition.toFixed(1)}</span>
                  </div>
                  <div className="w-full sm:w-40 h-1.5 rounded-full bg-[#E2E6F0] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        isTopThree ? 'bg-[#D2006E]' : 'bg-[#121C4E]/60'
                      }`}
                      style={{ width: `${Math.max(8, supportPct)}%` }}
                    />
                  </div>
                </div>
              </div>
            </motion.li>
          );
        })}
      </ol>
    </div>
  );
}
