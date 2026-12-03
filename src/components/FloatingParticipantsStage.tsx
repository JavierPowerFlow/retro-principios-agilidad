import { Check, Copy, QrCode, Users, X } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { QRCodeSVG } from 'qrcode.react';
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
  const [qrModalOpen, setQrModalOpen] = useState(false);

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

  return (
    <>
      {participants.length === 0 ? (
        <div className="min-h-[440px] rounded-2xl border border-[#E2E6F0] bg-[#F6F7FA] p-6 sm:p-10 flex items-center justify-center">
          <div className="max-w-3xl w-full grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            {/* Left: Invitation Copy & Shareable URL */}
            <div className="md:col-span-7 text-center md:text-left space-y-4">
              <div className="w-12 h-12 rounded-xl bg-white border border-[#E2E6F0] flex items-center justify-center text-[#D2006E] mx-auto md:mx-0">
                <Users className="w-5 h-5" />
              </div>
              <h3 className="font-display text-2xl font-bold text-[#121C4E]">
                Esperando participantes en la sala
              </h3>
              <p className="text-sm text-[#525F7F] leading-relaxed">
                Comparte el enlace o proyecta el código QR para que tu equipo se una desde su
                teléfono o computadora. Cada participante aparecerá flotando en esta pantalla en
                tiempo real.
              </p>

              <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                <div className="flex-1 min-w-0 px-3.5 py-2.5 rounded-lg bg-white border border-[#E2E6F0] text-xs font-mono text-[#525F7F] truncate text-left">
                  {participantUrl}
                </div>
                <button
                  type="button"
                  onClick={handleCopyInvite}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#121C4E] hover:bg-[#1E2B6B] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  {copied ? 'Copiado' : 'Copiar enlace'}
                </button>
              </div>
            </div>

            {/* Right: Ready-to-Scan QR Card */}
            <div className="md:col-span-5 flex flex-col items-center">
              <div className="bg-white rounded-2xl border border-[#E2E6F0] p-5 shadow-xs flex flex-col items-center">
                <QRCodeSVG
                  value={participantUrl}
                  size={188}
                  bgColor="#FFFFFF"
                  fgColor="#121C4E"
                  level="M"
                  includeMargin={false}
                  title="Código QR para unirse a la retrospectiva como participante"
                />
                <p className="mt-3 text-xs font-semibold text-[#121C4E]">
                  Escanea para unirte ahora
                </p>
                <button
                  type="button"
                  onClick={() => setQrModalOpen(true)}
                  className="mt-1.5 text-xs font-semibold text-[#D2006E] hover:text-[#B0005B] transition-colors cursor-pointer"
                >
                  Ampliar código QR
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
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
              <span className="font-semibold text-[#121C4E] tabular-nums">
                {participants.length}
              </span>{' '}
              {participants.length === 1 ? 'participante conectado' : 'participantes conectados'} en
              la dinámica
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => setQrModalOpen(true)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D2006E] hover:text-[#B0005B] transition-colors whitespace-nowrap cursor-pointer"
              >
                <QrCode className="w-4 h-4" />
                Mostrar código QR
              </button>
              <span aria-hidden="true" className="text-[#CBD5E1]">
                ·
              </span>
              <button
                type="button"
                onClick={handleCopyInvite}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#121C4E] hover:text-[#D2006E] transition-colors whitespace-nowrap cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Enlace copiado' : 'Copiar enlace'}
              </button>
            </div>
          </div>

          {/* Floating Participant Arena */}
          <div className="relative z-10 flex flex-wrap items-center justify-center gap-5 sm:gap-7 py-6">
            {participants.map((participant, index) => {
              const tone = AVATAR_TONES[index % AVATAR_TONES.length];
              const floatAnim = prefersReducedMotion ? undefined : getFloatMotion(index);
              const staggerOffset =
                index % 3 === 1 ? 'sm:mt-6' : index % 3 === 2 ? 'sm:-mt-4' : '';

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
                    <p
                      className={`text-xs mt-0.5 whitespace-nowrap ${
                        participant.hasReordered
                          ? 'text-[#15733D] font-medium'
                          : 'text-[#B45309] font-medium'
                      }`}
                    >
                      {participant.hasReordered ? 'Torre ajustada' : 'Sin mover su torre'}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}

      {/* Large Scannable QR Modal for Projector / Screen Sharing */}
      {qrModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="qr-modal-title"
          className="fixed inset-0 z-50 bg-[#121C4E]/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setQrModalOpen(false)}
        >
          <div
            className="bg-white rounded-2xl border border-[#E2E6F0] max-w-md w-full p-6 sm:p-8 shadow-xl space-y-5 text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 text-left">
              <div>
                <p className="font-display text-xs font-bold text-[#D2006E] mb-1">
                  Acceso de participantes
                </p>
                <h3 id="qr-modal-title" className="font-display text-xl font-extrabold text-[#121C4E]">
                  Escanea el código QR
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setQrModalOpen(false)}
                aria-label="Cerrar código QR"
                className="w-9 h-9 rounded-lg border border-[#E2E6F0] text-[#525F7F] hover:text-[#121C4E] hover:bg-[#F6F7FA] flex items-center justify-center transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-[#F6F7FA] rounded-2xl border border-[#E2E6F0] p-6 flex items-center justify-center">
              <div className="bg-white p-4 rounded-xl border border-[#E2E6F0]">
                <QRCodeSVG
                  value={participantUrl}
                  size={240}
                  bgColor="#FFFFFF"
                  fgColor="#121C4E"
                  level="M"
                  includeMargin={false}
                  title="Código QR ampliado para participantes"
                />
              </div>
            </div>

            <p className="text-xs text-[#525F7F] leading-relaxed">
              Los participantes pueden apuntar la cámara de su celular para ingresar directamente a
              la sesión y ordenar su torre de 12 bloques.
            </p>

            <div className="flex items-center gap-2">
              <div className="flex-1 min-w-0 px-3 py-2.5 rounded-lg bg-[#F6F7FA] border border-[#E2E6F0] text-xs font-mono text-[#525F7F] truncate text-left">
                {participantUrl}
              </div>
              <button
                type="button"
                onClick={handleCopyInvite}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#D2006E] hover:bg-[#B0005B] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copiado' : 'Copiar URL'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
