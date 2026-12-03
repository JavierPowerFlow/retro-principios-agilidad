import { ChevronDown, ChevronUp, GripVertical, Info, Lock } from 'lucide-react';
import { Reorder, useDragControls } from 'motion/react';
import React, { useRef } from 'react';
import { AgilePrinciple, PRINCIPLE_MAP } from '../shared/principles';

interface DraggableTowerProps {
  order: number[];
  locked: boolean;
  onReorder: (newOrder: number[]) => void;
  onMoveStep: (index: number, direction: -1 | 1) => void;
  onSelectPrinciple?: (principle: AgilePrinciple, position: number) => void;
}

interface TowerBlockProps {
  principle: AgilePrinciple;
  index: number;
  total: number;
  locked: boolean;
  onMoveStep: (index: number, direction: -1 | 1) => void;
  onSelectPrinciple?: (principle: AgilePrinciple, position: number) => void;
}

function TowerBlockItem({
  principle,
  index,
  total,
  locked,
  onMoveStep,
  onSelectPrinciple,
}: TowerBlockProps) {
  const dragControls = useDragControls();
  const pointerDownPosRef = useRef<{ x: number; y: number } | null>(null);
  const didDragRef = useRef(false);
  const position = index + 1;
  const isTopThree = position <= 3;

  const handleCardPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    pointerDownPosRef.current = { x: event.clientX, y: event.clientY };
    didDragRef.current = false;

    if (locked) return;
    // Allow dragging from anywhere on the block with a mouse, while keeping touch scrolling smooth outside the grip handle
    if (event.pointerType === 'mouse') {
      const target = event.target as HTMLElement;
      if (target.closest('button')) return;
      dragControls.start(event);
    }
  };

  const handlePrincipleBodyClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (!onSelectPrinciple) return;
    if (didDragRef.current) return;

    if (pointerDownPosRef.current) {
      const dx = Math.abs(event.clientX - pointerDownPosRef.current.x);
      const dy = Math.abs(event.clientY - pointerDownPosRef.current.y);
      if (dx > 6 || dy > 6) return;
    }

    onSelectPrinciple(principle, position);
  };

  return (
    <Reorder.Item
      value={principle.id}
      id={String(principle.id)}
      dragListener={false}
      dragControls={dragControls}
      layout="position"
      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
      onDragStart={() => {
        didDragRef.current = true;
      }}
      onDragEnd={() => {
        window.setTimeout(() => {
          didDragRef.current = false;
        }, 80);
      }}
      whileDrag={{
        scale: 1.015,
        zIndex: 30,
        boxShadow: '0 14px 32px -10px rgba(18, 28, 78, 0.22)',
      }}
      className="select-none list-none"
    >
      <div
        onPointerDown={handleCardPointerDown}
        className={`rounded-xl border transition-colors flex items-center gap-3 sm:gap-4 px-3 sm:px-4 py-3 sm:py-3.5 ${
          locked
            ? 'bg-[#F6F7FA] border-[#E2E6F0] opacity-90 cursor-default'
            : isTopThree
              ? 'bg-white border-[#D2006E]/30 hover:border-[#D2006E] cursor-grab active:cursor-grabbing shadow-2xs'
              : 'bg-white border-[#E2E6F0] hover:border-[#121C4E]/35 cursor-grab active:cursor-grabbing'
        }`}
      >
        {/* Dedicated Touch & Pointer Drag Handle */}
        <div
          onPointerDown={(e) => {
            if (!locked) {
              e.stopPropagation();
              didDragRef.current = false;
              dragControls.start(e);
            }
          }}
          className={`touch-none flex items-center gap-2 shrink-0 py-1 pr-1 ${
            locked
              ? 'text-[#94A3B8] cursor-not-allowed'
              : 'text-[#64748B] hover:text-[#D2006E] cursor-grab active:cursor-grabbing'
          }`}
          aria-label={locked ? 'Bloque bloqueado' : `Arrastrar principio ${principle.code}`}
          title={locked ? 'Bloqueado por el facilitador' : 'Arrastra hacia arriba o abajo'}
        >
          {locked ? (
            <Lock className="w-4 h-4 shrink-0" />
          ) : (
            <GripVertical className="w-5 h-5 shrink-0" />
          )}
          <div
            className={`w-9 h-9 rounded-lg flex items-center justify-center font-mono text-xs sm:text-sm font-semibold tabular-nums shrink-0 ${
              position === 1
                ? 'bg-[#D2006E] text-white'
                : isTopThree
                  ? 'bg-[#121C4E] text-white'
                  : 'bg-[#F6F7FA] text-[#121C4E] border border-[#E2E6F0]'
            }`}
          >
            {String(position).padStart(2, '0')}°
          </div>
        </div>

        {/* Principle Body — clickable to open explanation pop-up */}
        <div
          onClick={handlePrincipleBodyClick}
          className={`flex-1 min-w-0 group/info ${
            onSelectPrinciple ? 'cursor-pointer' : ''
          }`}
          title={onSelectPrinciple ? 'Haz clic para ver la explicación de este principio' : undefined}
        >
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-xs font-semibold text-[#D2006E] tabular-nums shrink-0">
              {principle.code}
            </span>
            <h3
              className={`font-display text-sm sm:text-base font-bold text-[#121C4E] leading-snug transition-colors ${
                onSelectPrinciple ? 'group-hover/info:text-[#D2006E]' : ''
              }`}
            >
              {principle.title}
            </h3>
          </div>
          <p className="text-xs sm:text-sm text-[#525F7F] mt-0.5 leading-snug">
            {principle.subtitle}
          </p>
        </div>

        {/* Action Controls: Explanation Pop-Up + Quick Up / Down */}
        <div className="flex items-center gap-1 shrink-0">
          {onSelectPrinciple && (
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => onSelectPrinciple(principle, position)}
              aria-label={`Ver explicación de ${principle.title}`}
              title="Ver explicación del principio"
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg border border-[#E2E6F0] bg-white hover:bg-[#FDF2F8] hover:border-[#D2006E]/40 hover:text-[#D2006E] text-[#525F7F] flex items-center justify-center transition-colors cursor-pointer"
            >
              <Info className="w-4 h-4" />
            </button>
          )}

          {!locked && (
            <>
              <button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() => onMoveStep(index, -1)}
                disabled={index === 0}
                aria-label={`Subir ${principle.title}`}
                title="Subir una posición"
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg border border-[#E2E6F0] bg-white hover:bg-[#FDF2F8] hover:border-[#D2006E]/40 hover:text-[#D2006E] text-[#525F7F] flex items-center justify-center transition-colors disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
              >
                <ChevronUp className="w-4 h-4" />
              </button>
              <button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() => onMoveStep(index, 1)}
                disabled={index === total - 1}
                aria-label={`Bajar ${principle.title}`}
                title="Bajar una posición"
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg border border-[#E2E6F0] bg-white hover:bg-[#FDF2F8] hover:border-[#D2006E]/40 hover:text-[#D2006E] text-[#525F7F] flex items-center justify-center transition-colors disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
              >
                <ChevronDown className="w-4 h-4" />
              </button>
            </>
          )}
        </div>
      </div>
    </Reorder.Item>
  );
}

export function DraggableTower({
  order,
  locked,
  onReorder,
  onMoveStep,
  onSelectPrinciple,
}: DraggableTowerProps) {
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#525F7F] px-1">
        <span className="font-semibold text-[#121C4E]">
          Cima de la torre · Mayor prioridad (01°)
        </span>
        <span className="hidden sm:inline">
          {onSelectPrinciple
            ? 'Clic en un principio para ver su explicación · Arrastra para ordenar'
            : 'Arrastra los bloques o usa las flechas'}
        </span>
      </div>

      <Reorder.Group
        axis="y"
        values={order}
        onReorder={(nextOrder) => {
          if (!locked) {
            onReorder(nextOrder);
          }
        }}
        className="space-y-2.5"
        aria-label="Torre interactiva de los 12 principios de agilidad"
      >
        {order.map((principleId, index) => {
          const principle = PRINCIPLE_MAP[principleId];
          if (!principle) return null;
          return (
            <TowerBlockItem
              key={principle.id}
              principle={principle}
              index={index}
              total={order.length}
              locked={locked}
              onMoveStep={onMoveStep}
              onSelectPrinciple={onSelectPrinciple}
            />
          );
        })}
      </Reorder.Group>

      <div className="flex items-center justify-between text-xs text-[#525F7F] px-1 pt-1">
        <span>Base de la torre · Menor prioridad (12°)</span>
        <span className="tabular-nums font-mono">12 bloques</span>
      </div>
    </div>
  );
}
