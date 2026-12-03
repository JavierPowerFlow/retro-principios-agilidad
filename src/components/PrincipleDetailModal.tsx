import {
  ArrowLeft,
  ArrowRight,
  Boxes,
  Check,
  Code2,
  FlaskConical,
  Handshake,
  Laptop,
  Lock,
  MessagesSquare,
  Scissors,
  ShieldCheck,
  Smartphone,
  TrendingUp,
  X,
  Zap,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import React, { useEffect, useState } from 'react';
import { AgilePrinciple } from '../shared/principles';

interface PrincipleDetailModalProps {
  principle: AgilePrinciple | null;
  currentPosition?: number;
  onClose: () => void;
}

interface SlidePhotoProps {
  src: string;
  alt: string;
  aspectClass?: string;
}

function SlidePhoto({ src, alt, aspectClass = 'aspect-[16/10]' }: SlidePhotoProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (failed) {
    return (
      <div
        className={`w-full ${aspectClass} rounded-xl bg-[#F6F7FA] border border-[#E2E6F0] flex items-center justify-center p-6 text-center`}
      >
        <p className="text-sm font-medium text-[#525F7F]">{alt}</p>
      </div>
    );
  }

  return (
    <div className={`w-full ${aspectClass} rounded-xl overflow-hidden bg-[#F6F7FA] border border-[#E2E6F0]`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="w-full h-full object-cover"
      />
    </div>
  );
}

function PrincipleQuote({ text }: { text: string }) {
  return (
    <blockquote className="text-base sm:text-lg font-bold italic text-[#D2006E] leading-relaxed">
      “{text}”
    </blockquote>
  );
}

function PlainWordsBlock({ description }: { description: string }) {
  return (
    <div className="space-y-2.5">
      <p className="font-display text-xs font-extrabold tracking-wide text-[#121C4E]">
        En palabras sencillas · App Móvil
      </p>
      <p className="text-sm sm:text-base text-[#334155] leading-relaxed">{description}</p>
      <div className="w-10 h-1 rounded-full bg-[#D2006E] pt-0.5" aria-hidden="true" />
    </div>
  );
}

function PrincipleSlideBody({ principleId }: { principleId: number }) {
  switch (principleId) {
    case 1:
      return (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8 items-center">
          <div className="md:col-span-6 space-y-6">
            <PrincipleQuote text="Nuestra mayor prioridad es satisfacer al cliente mediante la entrega temprana y continua de software con valor." />
            <PlainWordsBlock description="Cada versión resuelve pagos o consultas reales del cliente sin esperar meses para entregar valor." />
          </div>
          <div className="md:col-span-6">
            <SlidePhoto
              src="/assets/principles/principle-01.jpg"
              alt="Cliente utilizando la aplicación de banca móvil"
              aspectClass="aspect-[16/10]"
            />
          </div>
        </div>
      );

    case 2:
      return (
        <div className="space-y-8">
          <PrincipleQuote text="Aceptamos que los requisitos cambien, incluso en etapas tardías del desarrollo. Los procesos Ágiles aprovechan el cambio para proporcionar ventaja competitiva al cliente." />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-0 md:divide-x md:divide-[#E2E6F0] pt-2">
            <div className="md:pr-8 space-y-4">
              <div className="flex items-center gap-2.5 text-[#64748B]">
                <Lock className="w-4 h-4 shrink-0" />
                <h3 className="font-display text-base font-bold">Plan rígido</h3>
              </div>
              <ul className="space-y-3 text-sm text-[#475569]">
                <li>
                  <strong className="text-[#334155]">Rechazo:</strong> “Eso no estaba en el alcance inicial.”
                </li>
                <li>
                  <strong className="text-[#334155]">Demora:</strong> Meses para ajustar un flujo crítico.
                </li>
                <li>
                  <strong className="text-[#334155]">Riesgo:</strong> Lanzar funciones ya desactualizadas.
                </li>
              </ul>
            </div>

            <div className="md:pl-8 space-y-4 border-t md:border-t-0 border-[#E2E6F0] pt-6 md:pt-0">
              <div className="flex items-center gap-2.5 text-[#121C4E]">
                <Zap className="w-4 h-4 shrink-0 text-[#D2006E]" />
                <h3 className="font-display text-base font-bold">En nuestra App Móvil</h3>
              </div>
              <ul className="space-y-3 text-sm text-[#334155]">
                <li>
                  <strong className="text-[#121C4E]">Priorización:</strong> Ajustamos el rumbo si cambia el mercado.
                </li>
                <li>
                  <strong className="text-[#121C4E]">Respuesta:</strong> Adaptamos flujos ante nuevas regulaciones.
                </li>
                <li>
                  <strong className="text-[#121C4E]">Ventaja:</strong> Llegamos antes que la competencia.
                </li>
              </ul>
            </div>
          </div>
        </div>
      );

    case 3:
      return (
        <div className="space-y-8">
          <PrincipleQuote text="Entregamos software funcional frecuentemente, entre dos semanas y dos meses, con preferencia al periodo de tiempo más corto posible." />

          <div className="flex flex-col md:flex-row items-stretch gap-3 sm:gap-4 pt-2">
            <div className="flex-1 rounded-xl bg-[#F6F7FA] border border-[#E2E6F0]/80 p-5 space-y-2.5">
              <Scissors className="w-5 h-5 text-[#D2006E]" />
              <h3 className="font-display text-base font-bold text-[#121C4E]">1. Lotes pequeños</h3>
              <p className="text-sm text-[#525F7F] leading-relaxed">
                Partir grandes metas en entregas quincenales.
              </p>
            </div>

            <div className="hidden md:flex items-center justify-center text-[#94A3B8] shrink-0">
              <ArrowRight className="w-4 h-4" />
            </div>

            <div className="flex-1 rounded-xl bg-[#F6F7FA] border border-[#E2E6F0]/80 p-5 space-y-2.5">
              <Smartphone className="w-5 h-5 text-[#121C4E]" />
              <h3 className="font-display text-base font-bold text-[#121C4E]">2. Tiendas activas</h3>
              <p className="text-sm text-[#525F7F] leading-relaxed">
                Publicación continua en iOS y Android.
              </p>
            </div>

            <div className="hidden md:flex items-center justify-center text-[#94A3B8] shrink-0">
              <ArrowRight className="w-4 h-4" />
            </div>

            <div className="flex-1 rounded-xl bg-[#F6F7FA] border border-[#E2E6F0]/80 p-5 space-y-2.5">
              <TrendingUp className="w-5 h-5 text-[#007C91]" />
              <h3 className="font-display text-base font-bold text-[#121C4E]">3. Aprendizaje real</h3>
              <p className="text-sm text-[#525F7F] leading-relaxed">
                Validación temprana en manos del usuario.
              </p>
            </div>
          </div>
        </div>
      );

    case 4:
      return (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8 items-center">
          <div className="md:col-span-6 order-2 md:order-1">
            <SlidePhoto
              src="/assets/principles/principle-04.jpg"
              alt="Equipos de negocio, diseño e ingeniería colaborando juntos"
              aspectClass="aspect-[3/2]"
            />
          </div>
          <div className="md:col-span-6 order-1 md:order-2 space-y-6">
            <PrincipleQuote text="Los responsables de negocio y los desarrolladores trabajamos juntos de forma cotidiana durante todo el proyecto." />
            <PlainWordsBlock description="Negocio, diseño e ingeniería deciden juntos cada día en vez de pasarse documentos por encima del muro." />
          </div>
        </div>
      );

    case 5:
      return (
        <div className="space-y-8">
          <PrincipleQuote text="Los proyectos se desarrollan en torno a individuos motivados. Hay que darles el entorno y el apoyo que necesitan, y confiarles la ejecución del trabajo." />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
            <div className="space-y-3">
              <div className="w-11 h-11 rounded-xl bg-[#FDF2F8] text-[#D2006E] flex items-center justify-center">
                <Laptop className="w-5 h-5" />
              </div>
              <h3 className="font-display text-base font-bold text-[#121C4E]">Entorno sin fricción</h3>
              <p className="text-sm text-[#525F7F] leading-relaxed">
                Accesos listos y herramientas ágiles para programar.
              </p>
            </div>

            <div className="space-y-3">
              <div className="w-11 h-11 rounded-xl bg-[#E6F6F8] text-[#007C91] flex items-center justify-center">
                <Handshake className="w-5 h-5" />
              </div>
              <h3 className="font-display text-base font-bold text-[#121C4E]">Apoyo real</h3>
              <p className="text-sm text-[#525F7F] leading-relaxed">
                Bloqueos removidos rápido entre áreas del banco.
              </p>
            </div>

            <div className="space-y-3">
              <div className="w-11 h-11 rounded-xl bg-[#EEF1F8] text-[#121C4E] flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="font-display text-base font-bold text-[#121C4E]">Confianza técnica</h3>
              <p className="text-sm text-[#525F7F] leading-relaxed">
                Autonomía para ejecutar sin microgestión diaria.
              </p>
            </div>
          </div>
        </div>
      );

    case 6:
      return (
        <div className="space-y-8">
          <PrincipleQuote text="El método más eficiente y efectivo de comunicar información al equipo de desarrollo y entre sus miembros es la conversación cara a cara." />

          <div className="pt-4 pb-2 space-y-4 max-w-2xl">
            <MessagesSquare className="w-8 h-8 text-[#121C4E]" />
            <p className="font-display text-lg sm:text-2xl font-bold text-[#121C4E] leading-snug">
              En sencillo: cinco minutos en llamada o pizarra ahorran días de malentendidos en chats y tickets.
            </p>
          </div>
        </div>
      );

    case 7:
      return (
        <div className="space-y-8">
          <PrincipleQuote text="El software funcionando es la medida principal de progreso." />

          <div className="py-6 sm:py-10 text-center space-y-4">
            <p className="font-display text-3xl sm:text-5xl font-extrabold text-[#121C4E] tracking-tight">
              En producción
            </p>
            <p className="text-sm sm:text-base text-[#525F7F] max-w-xl mx-auto leading-relaxed">
              El avance real no son horas ni tareas movidas; es código estable funcionando en la App del cliente.
            </p>
          </div>
        </div>
      );

    case 8:
      return (
        <div className="space-y-8">
          <PrincipleQuote text="Los procesos Ágiles promueven el desarrollo sostenible. Los promotores, desarrolladores y usuarios debemos ser capaces de mantener un ritmo constante de forma indefinida." />

          <div className="space-y-6 pt-2">
            {/* Irregular pace */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2 text-xs sm:text-sm font-semibold text-[#64748B]">
                <span>Carreras de último minuto (desgaste y errores)</span>
                <span className="shrink-0">Irregular</span>
              </div>
              <div className="grid grid-cols-6 gap-2 items-end h-14">
                <div className="h-14 rounded-md bg-[#CBD5E1]" />
                <div className="h-5 rounded-md bg-[#CBD5E1]" />
                <div className="h-12 rounded-md bg-[#CBD5E1]" />
                <div className="h-4 rounded-md bg-[#CBD5E1]" />
                <div className="h-11 rounded-md bg-[#CBD5E1]" />
                <div className="h-3.5 rounded-md bg-[#CBD5E1]" />
              </div>
            </div>

            {/* Sustainable pace */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2 text-xs sm:text-sm font-semibold">
                <span className="text-[#121C4E]">Ritmo sostenible en la App (calidad predecible)</span>
                <span className="text-[#007C91] shrink-0">Constante</span>
              </div>
              <div className="grid grid-cols-6 gap-2 items-end h-11">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <div key={idx} className="h-11 rounded-md bg-[#007C91]" />
                ))}
              </div>
            </div>
          </div>
        </div>
      );

    case 9:
      return (
        <div className="space-y-8">
          <PrincipleQuote text="La atención continua a la excelencia técnica y al buen diseño mejora la Agilidad." />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            <div className="rounded-xl bg-[#F6F7FA] border border-[#E2E6F0]/80 p-5 space-y-2.5">
              <Code2 className="w-5 h-5 text-[#D2006E]" />
              <h3 className="font-display text-base font-bold text-[#121C4E]">Código limpio</h3>
              <p className="text-sm text-[#525F7F] leading-relaxed">
                Cambios rápidos sin romper pantallas.
              </p>
            </div>

            <div className="rounded-xl bg-[#F6F7FA] border border-[#E2E6F0]/80 p-5 space-y-2.5">
              <FlaskConical className="w-5 h-5 text-[#121C4E]" />
              <h3 className="font-display text-base font-bold text-[#121C4E]">Pruebas automáticas</h3>
              <p className="text-sm text-[#525F7F] leading-relaxed">
                Lanzamientos seguros cada quincena.
              </p>
            </div>

            <div className="rounded-xl bg-[#F6F7FA] border border-[#E2E6F0]/80 p-5 space-y-2.5">
              <Boxes className="w-5 h-5 text-[#007C91]" />
              <h3 className="font-display text-base font-bold text-[#121C4E]">Deuda controlada</h3>
              <p className="text-sm text-[#525F7F] leading-relaxed">
                Refactorización continua en cada ciclo.
              </p>
            </div>
          </div>
        </div>
      );

    case 10:
      return (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8 items-center">
          <div className="md:col-span-7 space-y-6">
            <PrincipleQuote text="La simplicidad, o el arte de maximizar la cantidad de trabajo no realizado, es esencial." />
            <PlainWordsBlock description="No construir botones ni opciones que nadie usa. Menos código innecesario significa menos errores." />
          </div>
          <div className="md:col-span-5 flex justify-center">
            <div className="w-full max-w-[240px]">
              <SlidePhoto
                src="/assets/principles/principle-10.jpg"
                alt="Escritorio minimalista representando la simplicidad"
                aspectClass="aspect-[2/3]"
              />
            </div>
          </div>
        </div>
      );

    case 11:
      return (
        <div className="space-y-8">
          <PrincipleQuote text="Las mejores arquitecturas, requisitos y diseños emergen de equipos auto-organizados." />

          <ul className="space-y-4 pt-2">
            {[
              {
                label: 'Propiedad técnica',
                text: 'Quienes construyen la app proponen la arquitectura.',
              },
              {
                label: 'Decisión cercana',
                text: 'Resolvemos el cómo sin esperar aprobaciones lejanas.',
              },
              {
                label: 'Criterio compartido',
                text: 'Toda voz técnica cuenta antes de programar.',
              },
            ].map((item) => (
              <li key={item.label} className="flex items-start gap-3 text-sm sm:text-base text-[#334155]">
                <span className="mt-0.5 w-5 h-5 rounded-full bg-[#D2006E] text-white flex items-center justify-center shrink-0">
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </span>
                <span>
                  <strong className="text-[#121C4E]">{item.label}:</strong> {item.text}
                </span>
              </li>
            ))}
          </ul>
        </div>
      );

    case 12:
      return (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8 items-center">
          <div className="md:col-span-7 space-y-5">
            <PrincipleQuote text="A intervalos regulares el equipo reflexiona sobre cómo ser más efectivo para a continuación ajustar y perfeccionar su comportamiento en consecuencia." />
            <p className="text-sm sm:text-base text-[#334155] leading-relaxed">
              Lo que deberíamos mantener siempre: pausar, mirarnos con honestidad y cambiar hábitos concretos.
            </p>
            <p className="font-display text-sm sm:text-base font-bold text-[#121C4E] flex flex-wrap items-center gap-1.5">
              <span>Observar</span>
              <span aria-hidden="true" className="text-[#D2006E]">→</span>
              <span>Conversar</span>
              <span aria-hidden="true" className="text-[#121C4E]">→</span>
              <span>Experimentar</span>
              <span aria-hidden="true" className="text-[#007C91]">→</span>
              <span>Medir</span>
            </p>
          </div>
          <div className="md:col-span-5 flex items-center justify-center py-2">
            <svg
              viewBox="0 0 200 200"
              className="w-44 h-44 sm:w-52 sm:h-52"
              role="img"
              aria-label="Ciclo continuo: Observar, Conversar, Experimentar y Medir"
            >
              {/* Top-left arc (light slate) */}
              <path
                d="M 28 100 A 72 72 0 0 1 100 28"
                fill="none"
                stroke="#E2E6F0"
                strokeWidth="12"
                strokeLinecap="round"
              />
              {/* Top-right arc (magenta) */}
              <path
                d="M 100 28 A 72 72 0 0 1 172 100"
                fill="none"
                stroke="#D2006E"
                strokeWidth="12"
                strokeLinecap="round"
              />
              {/* Bottom-right arc (deep navy) */}
              <path
                d="M 172 100 A 72 72 0 0 1 100 172"
                fill="none"
                stroke="#121C4E"
                strokeWidth="12"
                strokeLinecap="round"
              />
              {/* Bottom-left arc (teal) */}
              <path
                d="M 100 172 A 72 72 0 0 1 28 100"
                fill="none"
                stroke="#007C91"
                strokeWidth="12"
                strokeLinecap="round"
              />
              {/* Cycle nodes */}
              <circle cx="100" cy="28" r="10" fill="#D2006E" />
              <circle cx="172" cy="100" r="10" fill="#121C4E" />
              <circle cx="100" cy="172" r="10" fill="#007C91" />
            </svg>
          </div>
        </div>
      );

    default:
      return null;
  }
}

export function PrincipleDetailModal({
  principle,
  currentPosition,
  onClose,
}: PrincipleDetailModalProps) {
  useEffect(() => {
    if (!principle) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [principle, onClose]);

  return (
    <AnimatePresence>
      {principle && (
        <motion.div
          key="principle-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#121C4E]/45 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="principle-modal-title"
        >
          <motion.div
            key={`principle-modal-card-${principle.id}`}
            initial={{ opacity: 0, scale: 0.97, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-3xl max-h-[90vh] flex flex-col rounded-2xl bg-white border border-[#D2006E]/35 shadow-2xl shadow-[#121C4E]/20 overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 px-6 sm:px-8 pt-6 sm:pt-7 pb-4 border-b border-[#E2E6F0]/70">
              <div className="min-w-0">
                <p className="font-mono text-xs font-bold tracking-wide text-[#D2006E] tabular-nums">
                  Principio {principle.code} · Manifiesto Ágil
                </p>
                <h2
                  id="principle-modal-title"
                  className="font-display text-2xl sm:text-3xl font-extrabold text-[#121C4E] tracking-tight mt-1"
                >
                  {principle.title}
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar explicación del principio"
                className="w-10 h-10 rounded-lg border border-[#E2E6F0] bg-white hover:bg-[#FDF2F8] hover:border-[#D2006E]/40 hover:text-[#D2006E] text-[#525F7F] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Slide Content Body */}
            <div className="flex-1 overflow-y-auto px-6 sm:px-8 py-6 sm:py-7">
              <PrincipleSlideBody principleId={principle.id} />
            </div>

            {/* Footer Action */}
            <div className="px-6 sm:px-8 py-4 bg-[#F6F7FA] border-t border-[#E2E6F0] flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-[#525F7F] tabular-nums">
                {typeof currentPosition === 'number'
                  ? `Posición actual en tu torre: ${String(currentPosition).padStart(2, '0')}° de 12`
                  : principle.subtitle}
              </p>

              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#D2006E] hover:bg-[#B0005B] text-white font-display text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                Volver a la torre
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
