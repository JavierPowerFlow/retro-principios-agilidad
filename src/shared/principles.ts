export interface AgilePrinciple {
  id: number;
  code: string;
  title: string;
  subtitle: string;
}

export const AGILE_PRINCIPLES: AgilePrinciple[] = [
  {
    id: 1,
    code: '01',
    title: 'Satisfacer al cliente',
    subtitle: 'Entrega temprana y continua de valor',
  },
  {
    id: 2,
    code: '02',
    title: 'Bienvenido el cambio',
    subtitle: 'Incluso tarde: es ventaja competitiva',
  },
  {
    id: 3,
    code: '03',
    title: 'Entregar seguido',
    subtitle: 'Software funcional, en el ciclo más corto',
  },
  {
    id: 4,
    code: '04',
    title: 'Negocio y tech juntos',
    subtitle: 'Todos los días, no por traspasos',
  },
  {
    id: 5,
    code: '05',
    title: 'Personas motivadas',
    subtitle: 'Entorno, apoyo y confianza para ejecutar',
  },
  {
    id: 6,
    code: '06',
    title: 'Conversación directa',
    subtitle: 'Cara a cara es lo más efectivo',
  },
  {
    id: 7,
    code: '07',
    title: 'Software que funciona',
    subtitle: 'Es la medida principal de progreso',
  },
  {
    id: 8,
    code: '08',
    title: 'Ritmo sostenible',
    subtitle: 'Constante, de forma indefinida',
  },
  {
    id: 9,
    code: '09',
    title: 'Excelencia técnica',
    subtitle: 'El buen diseño mejora la agilidad',
  },
  {
    id: 10,
    code: '10',
    title: 'Simplicidad',
    subtitle: 'Maximizar el trabajo no realizado',
  },
  {
    id: 11,
    code: '11',
    title: 'Equipos auto-organizados',
    subtitle: 'De ahí emergen los mejores diseños',
  },
  {
    id: 12,
    code: '12',
    title: 'Reflexionar y ajustar',
    subtitle: 'A intervalos regulares, como equipo',
  },
];

export const DEFAULT_PRINCIPLE_ORDER: number[] = AGILE_PRINCIPLES.map((p) => p.id);

export const PRINCIPLE_MAP: Record<number, AgilePrinciple> = Object.fromEntries(
  AGILE_PRINCIPLES.map((p) => [p.id, p])
);

export type SessionStatus = 'idle' | 'active' | 'results';

export interface FacilitatorInfo {
  id: string;
  name: string;
  joinedAt: string;
}

export interface ParticipantInfo {
  id: string;
  name: string;
  order: number[];
  hasReordered: boolean;
  excludedFromResults: boolean;
  joinedBeforeFacilitator: boolean;
  joinedAt: string;
  updatedAt: string;
}

export interface ConsolidatedBlock {
  principle: AgilePrinciple;
  towerPosition: number; // 1..12 top to bottom
  consensusRank: number; // shared rank when tied
  isTied: boolean;
  tieGroup: number | null;
  firstPlaceVotes: number;
  supportingVotes: number; // votes at or above deciding depth
  decidingDepth: number; // top-K tier where this block won
  averagePosition: number;
}

export interface SessionSnapshot {
  sessionId: string;
  sessionName: string;
  startedAt: string;
  status: SessionStatus;
  facilitator: FacilitatorInfo | null;
  participants: ParticipantInfo[];
  consolidated: ConsolidatedBlock[];
  updatedAt: string;
}

export function isValidPrincipleOrder(order: unknown): order is number[] {
  if (!Array.isArray(order) || order.length !== AGILE_PRINCIPLES.length) {
    return false;
  }
  const seen = new Set<number>();
  for (const item of order) {
    if (typeof item !== 'number' || !Number.isInteger(item) || item < 1 || item > 12 || seen.has(item)) {
      return false;
    }
    seen.add(item);
  }
  return seen.size === 12;
}

/**
 * Computes the consolidated 12-block tower from top (position 1) to bottom (position 12).
 *
 * Rules:
 * - At the top of the tower goes the principle that the majority of participants placed first,
 *   and so on downwards using cumulative positional support (top-k majority).
 * - Whenever there is a tie, tied blocks are placed directly one on top of the other using
 *   the principle's original number (01..12) as the top-to-bottom ordinal.
 */
export function computeConsolidatedTower(participants: ParticipantInfo[]): ConsolidatedBlock[] {
  const totalParticipants = participants.length;

  if (totalParticipants === 0) {
    return AGILE_PRINCIPLES.map((principle, idx) => ({
      principle,
      towerPosition: idx + 1,
      consensusRank: idx + 1,
      isTied: false,
      tieGroup: null,
      firstPlaceVotes: 0,
      supportingVotes: 0,
      decidingDepth: idx + 1,
      averagePosition: idx + 1,
    }));
  }

  // Precompute 1-indexed positions for each principle across participants
  const positionsByPrinciple = new Map<number, number[]>();
  for (const p of AGILE_PRINCIPLES) {
    positionsByPrinciple.set(p.id, []);
  }

  for (const participant of participants) {
    const order = isValidPrincipleOrder(participant.order)
      ? participant.order
      : DEFAULT_PRINCIPLE_ORDER;
    order.forEach((principleId, index) => {
      positionsByPrinciple.get(principleId)?.push(index + 1);
    });
  }

  const remaining = new Set<number>(DEFAULT_PRINCIPLE_ORDER);
  const result: ConsolidatedBlock[] = [];
  let depth = 1;
  let tieGroupCounter = 0;

  while (remaining.size > 0) {
    let maxVotes = 0;
    const voteCounts = new Map<number, number>();

    for (const id of remaining) {
      const positions = positionsByPrinciple.get(id) ?? [];
      let count = 0;
      for (const pos of positions) {
        if (pos <= depth) {
          count += 1;
        }
      }
      voteCounts.set(id, count);
      if (count > maxVotes) {
        maxVotes = count;
      }
    }

    if (maxVotes === 0 && depth < 12) {
      depth += 1;
      continue;
    }

    // All remaining principles achieving maxVotes at this depth
    const winners = Array.from(remaining)
      .filter((id) => (voteCounts.get(id) ?? 0) === maxVotes)
      .sort((a, b) => a - b); // Tie-breaker: principle number ordinal top-to-bottom

    const isTied = winners.length > 1;
    const currentTieGroup = isTied ? ++tieGroupCounter : null;
    const consensusRank = result.length + 1;

    for (const winnerId of winners) {
      const positions = positionsByPrinciple.get(winnerId) ?? [];
      const firstPlaceVotes = positions.filter((pos) => pos === 1).length;
      const sumPos = positions.reduce((acc, pos) => acc + pos, 0);
      const averagePosition =
        positions.length > 0 ? Math.round((sumPos / positions.length) * 10) / 10 : 0;

      result.push({
        principle: PRINCIPLE_MAP[winnerId],
        towerPosition: result.length + 1,
        consensusRank,
        isTied,
        tieGroup: currentTieGroup,
        firstPlaceVotes,
        supportingVotes: voteCounts.get(winnerId) ?? 0,
        decidingDepth: depth,
        averagePosition,
      });

      remaining.delete(winnerId);
    }

    if (depth < 12) {
      depth += 1;
    }
  }

  return result;
}
