import { Check, Copy, Users } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { useState } from 'react';
import { toast } from 'sonner';
import { ParticipantInfo } from '../shared/principles';

interface FloatingParticipantsStageProps {
  participants: ParticipantInfo[];
}

const AVATAR_TONES = [
  'bg-[#D2006E] text-white',
  'bg-[#121C4E] text-white',
  'bg-[#0072CE] text-white',
  'bg-[#8E1B5E] text-white',
  'bg-[#2A5C8A] text-white',
  'bg-[#4A2574] text-white',
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'P';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function getFloatMotion(index: number) {
  const yAmplitude = 6 + (index % 3) * 3;
  const xAmplitude = 4 + ((index + 1) % 3) * 2;
  const duration = 4.2 + (index % 4) * 0.7;
  const direction = index % 2 === 0 ? 1 : -1;

  return {
    y: [0, -yAmplitude * direction, 0, yAmplitude * 0.6 * direction, 0],
    x: [0, xAmplitude * direction, -xAmplitude * 0.5 * direction, 0],
    transition: {
      duration,
      repeat: Infinity,
      ease: 'easeInOut' as const,
      delay: (index % 5) * 0.25,
    },
  };
}

export function FloatingParticipantsStage({ participants }: FloatingParticipantsStageProps) {
  const prefersReducedMotion = useReducedMotion();
  const [copied, setCopied] = useState(false);

  const participantUrl = `${window.location.origin}/participante`;

  const handleCopyInvite = async () => {
    try {
      await navigator.clipboard.writeText(participantUrl);
      setCopied(true);
      toast.success('Enlace para participantes copiado al portapapeles.');
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      toast.error('No se pudo copiar el enlace automáticamente.');
    }
  };

  if (participants.length === 0) {
    return (
      <div className="min-h-[420px] rounded-2xl border border-[#E2E6F0] bg-[#F6F7FA] flex flex-col items-center justify-center p-8 text-center">
        <div className="w-14 h-14 rounded-2xl bg-white border border-[#E2E6F0] flex items-center justify-center mb-5 text-[#D2006E]">
          <Users className="w-6 h-6" />
        </div>
        <h3 className="font-display text-xl font-bold text-[#121C4E] mb-2">
          Esperando participantes en la sala
        </h3>
        <p className="text-sm text-[#525F7F] max-w-md mb-6 leading-relaxed">
          Comparte el enlace de acceso con tu equipo. A medida que cada integrante ingrese su nombre,
          aparecerá flotando en esta pantalla en tiempo real.
        </p>
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full max-w-md">
          <div className="flex-1 w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#E2E6F0] text-xs font-mono text-[#525F7F] truncate text-left">
            {participantUrl}
          </div>
          <button
            type="button"
            onClick={handleCopyInvite}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#121C4E] hover:bg-[#1E2B6B] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copiado' : 'Copiar enlace'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-[440px] rounded-2xl border border-[#E2E6F0] bg-[#F6F7FA] overflow-hidden p-6 sm:p-10">
      {/* Subtle architectural dot canvas */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-50"
        style={{
          backgroundImage: 'radial-gradient(#CBD5E1 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      />

      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 mb-8 pb-4 border-b border-[#E2E6F0]/80">
        <div className="text-sm text-[#525F7F]">
          <span className="font-semibold text-[#121C4E] tabular-nums">{participants.length}</span>{' '}
          {participants.length === 1 ? 'participante conectado' : 'participantes conectados'} en la
          dinámica
        </div>
        <button
          type="button"
          onClick={handleCopyInvite}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#121C4E] hover:text-[#D2006E] transition-colors whitespace-nowrap cursor-pointer"
        >
          {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? 'Enlace copiado' : 'Copiar enlace de invitación'}
        </button>
      </div>

      {/* Floating Participant Arena */}
      <div className="relative z-10 flex flex-wrap items-center justify-center gap-5 sm:gap-7 py-6">
        {participants.map((participant, index) => {
          const tone = AVATAR_TONES[index % AVATAR_TONES.length];
          const floatAnim = prefersReducedMotion ? undefined : getFloatMotion(index);
          const staggerOffset = index % 3 === 1 ? 'sm:mt-6' : index % 3 === 2 ? 'sm:-mt-4' : '';

          return (
            <motion.div
              key={participant.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{
                opacity: 1,
                scale: 1,
                ...(floatAnim ? { x: floatAnim.x, y: floatAnim.y } : {}),
              }}
              transition={
                floatAnim
                  ? {
                      opacity: { duration: 0.25 },
                      scale: { duration: 0.25 },
                      x: floatAnim.transition,
                      y: floatAnim.transition,
                    }
                  : { duration: 0.25 }
              }
              className={`bg-white border border-[#E2E6F0] rounded-2xl px-5 py-4 shadow-sm flex items-center gap-3.5 max-w-[260px] ${staggerOffset}`}
            >
              <div
                className={`w-11 h-11 rounded-full flex items-center justify-center font-display text-sm font-bold shrink-0 ${tone}`}
              >
                {getInitials(participant.name)}
              </div>
              <div className="min-w-0">
                <p className="font-display text-sm font-bold text-[#121C4E] truncate">
                  {participant.name}
                </p>
                <p className="text-xs text-[#525F7F] mt-0.5 whitespace-nowrap">
                  {participant.hasReordered ? 'Torre ajustada' : 'Orden inicial'}
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
