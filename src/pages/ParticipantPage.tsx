import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Loader2,
  Lock,
  LogOut,
  Play,
  RotateCcw,
  UserCheck,
} from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { ConsolidatedTower } from '../components/ConsolidatedTower';
import { DraggableTower } from '../components/DraggableTower';
import { Footer } from '../components/Footer';
import { Navbar } from '../components/Navbar';
import { PrincipleDetailModal } from '../components/PrincipleDetailModal';
import { useSession } from '../context/SessionContext';
import { AgilePrinciple, DEFAULT_PRINCIPLE_ORDER } from '../shared/principles';

export function ParticipantPage() {
  const {
    snapshot,
    isLoading,
    currentParticipant,
    joinAsParticipant,
    leaveAsParticipant,
    confirmParticipantContinuation,
    updateParticipantOrder,
  } = useSession();

  const [name, setName] = useState('');
  const [nameTouched, setNameTouched] = useState(false);
  const [isJoining, setIsJoining] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);
  const [isConfirmingContinue, setIsConfirmingContinue] = useState(false);

  const [localOrder, setLocalOrder] = useState<number[]>(DEFAULT_PRINCIPLE_ORDER);
  const [isSavingOrder, setIsSavingOrder] = useState(false);
  const [isResettingOrder, setIsResettingOrder] = useState(false);
  const [resultsTab, setResultsTab] = useState<'consolidated' | 'personal'>('consolidated');
  const [selectedPrinciple, setSelectedPrinciple] = useState<{
    principle: AgilePrinciple;
    position: number;
  } | null>(null);

  const saveTimeoutRef = useRef<number | null>(null);
  const hasShownFirstMoveToastRef = useRef(false);

  // Sync local order when participant first loads or when session resets
  useEffect(() => {
    if (currentParticipant) {
      setLocalOrder(currentParticipant.order);
    } else {
      setLocalOrder(DEFAULT_PRINCIPLE_ORDER);
      hasShownFirstMoveToastRef.current = false;
      setSelectedPrinciple(null);
    }
  }, [currentParticipant?.id, snapshot?.sessionId]);

  // Switch automatically to consolidated tab when results are published
  useEffect(() => {
    if (snapshot?.status === 'results') {
      setResultsTab('consolidated');
    }
  }, [snapshot?.status]);

  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current !== null) {
        window.clearTimeout(saveTimeoutRef.current);
      }
    };
  }, []);

  const isResultsPublished = snapshot?.status === 'results';
  const waitingForFacilitator = Boolean(
    currentParticipant && !snapshot?.facilitator && !isResultsPublished
  );
  const needsContinueDecision = Boolean(
    currentParticipant &&
      snapshot?.facilitator &&
      currentParticipant.joinedBeforeFacilitator &&
      !isResultsPublished
  );
  const includedParticipantsCount = (snapshot?.participants ?? []).filter(
    (p) => !p.excludedFromResults
  ).length;
  const nameError =
    nameTouched && name.trim().length < 2
      ? 'Ingresa tu nombre (mínimo 2 caracteres) para unirte.'
      : nameTouched && name.trim().length > 60
        ? 'El nombre no puede superar los 60 caracteres.'
        : '';

  const handleJoinSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setNameTouched(true);
    const trimmed = name.trim();
    if (trimmed.length < 2 || trimmed.length > 60) {
      toast.error('Ingresa un nombre válido para participar en la retrospectiva.');
      return;
    }

    setIsJoining(true);
    try {
      const joined = await joinAsParticipant(trimmed);
      setLocalOrder(joined.order);
      setName('');
      setNameTouched(false);
      toast.success(`¡Bienvenido/a, ${joined.name}! Ya apareces en el panel del facilitador.`);
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'No fue posible unirte a la sesión.';
      toast.error(msg);
    } finally {
      setIsJoining(false);
    }
  };

  const persistOrder = (nextOrder: number[], immediate = false) => {
    if (isResultsPublished) return;

    if (saveTimeoutRef.current !== null) {
      window.clearTimeout(saveTimeoutRef.current);
    }

    const executeSave = async () => {
      setIsSavingOrder(true);
      try {
        await updateParticipantOrder(nextOrder);
        if (!hasShownFirstMoveToastRef.current) {
          hasShownFirstMoveToastRef.current = true;
          toast.success('Tu orden se está sincronizando automáticamente.');
        }
      } catch (error) {
        const msg = error instanceof Error ? error.message : 'Error al guardar tu orden.';
        toast.error(msg);
      } finally {
        setIsSavingOrder(false);
      }
    };

    if (immediate) {
      executeSave();
    } else {
      saveTimeoutRef.current = window.setTimeout(executeSave, 220);
    }
  };

  const handleReorder = (nextOrder: number[]) => {
    if (isResultsPublished) return;
    setLocalOrder(nextOrder);
    persistOrder(nextOrder, false);
  };

  const handleMoveStep = (index: number, direction: -1 | 1) => {
    if (isResultsPublished) return;
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= localOrder.length) return;

    const nextOrder = [...localOrder];
    const [moved] = nextOrder.splice(index, 1);
    nextOrder.splice(targetIndex, 0, moved);

    setLocalOrder(nextOrder);
    persistOrder(nextOrder, true);
  };

  const handleResetOrder = async () => {
    if (isResultsPublished) return;
    setIsResettingOrder(true);
    const defaultOrder = [...DEFAULT_PRINCIPLE_ORDER];
    setLocalOrder(defaultOrder);
    try {
      await updateParticipantOrder(defaultOrder);
      toast.info('Se restableció el orden inicial del 01 al 12.');
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'No se pudo restablecer el orden.';
      toast.error(msg);
    } finally {
      setIsResettingOrder(false);
    }
  };

  const handleLeaveSession = async () => {
    setIsLeaving(true);
    try {
      await leaveAsParticipant();
      setSelectedPrinciple(null);
      toast.info('Saliste de la sala. Puedes volver a ingresar cuando lo desees.');
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'No fue posible salir de la sala.';
      toast.error(msg);
    } finally {
      setIsLeaving(false);
    }
  };

  const handleConfirmContinuation = async () => {
    setIsConfirmingContinue(true);
    try {
      await confirmParticipantContinuation();
      toast.success('¡Perfecto! Continúa ordenando tu torre en la sesión.');
    } catch (error) {
      const msg =
        error instanceof Error ? error.message : 'No fue posible confirmar tu continuidad.';
      toast.error(msg);
    } finally {
      setIsConfirmingContinue(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F7FA] text-[#121C4E]">
      <Navbar />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12">
        {isLoading ? (
          <div className="bg-white rounded-2xl border border-[#E2E6F0] p-8 space-y-4 animate-pulse">
            <div className="h-7 w-64 bg-[#E2E6F0] rounded" />
            <div className="h-4 w-96 max-w-full bg-[#F6F7FA] rounded" />
            <div className="space-y-3 pt-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-16 bg-[#F6F7FA] rounded-xl border border-[#E2E6F0]" />
              ))}
            </div>
          </div>
        ) : !currentParticipant ? (
          /* Step 1: Participant Name Registration (or Results view if already closed) */
          <div className="space-y-8">
            {isResultsPublished ? (
              <div className="bg-white rounded-2xl border border-[#E2E6F0] p-6 sm:p-8 space-y-6">
                <div className="flex items-start gap-3.5 pb-5 border-b border-[#E2E6F0]">
                  <div className="w-10 h-10 rounded-xl bg-[#FDF2F8] text-[#D2006E] flex items-center justify-center shrink-0">
                    <Lock className="w-5 h-5" />
                  </div>
                  <div>
                    <h1 className="font-display text-2xl font-bold text-[#121C4E]">
                      Resultados consolidados publicados
                    </h1>
                    <p className="text-sm text-[#525F7F] mt-1">
                      La votación de esta sesión ya fue cerrada por el facilitador. Revisa la torre
                      consolidada del equipo mientras se abre una nueva sesión.
                    </p>
                  </div>
                </div>
                <ConsolidatedTower
                  blocks={snapshot?.consolidated ?? []}
                  totalParticipants={includedParticipantsCount}
                />
              </div>
            ) : (
              <div className="max-w-xl mx-auto bg-white rounded-2xl border border-[#E2E6F0] p-7 sm:p-9">
                <div className="w-12 h-12 rounded-xl bg-[#D2006E] text-white flex items-center justify-center mb-5">
                  <UserCheck className="w-6 h-6" />
                </div>

                <p className="font-display text-sm font-bold text-[#D2006E] mb-1.5">
                  Panel Participante
                </p>
                <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#121C4E] tracking-tight mb-3">
                  Ingresa tu nombre para sumarte
                </h1>
                <p className="text-sm text-[#525F7F] leading-relaxed mb-7">
                  Tu nombre aparecerá de inmediato en la pantalla del facilitador. Luego podrás
                  arrastrar y ordenar tu torre con los 12 principios de agilidad.
                </p>

                <form onSubmit={handleJoinSubmit} noValidate className="space-y-5">
                  <div>
                    <label
                      htmlFor="participant-name"
                      className="block text-sm font-semibold text-[#121C4E] mb-1.5"
                    >
                      Tu nombre <span className="text-[#D2006E]">*</span>
                    </label>
                    <input
                      id="participant-name"
                      type="text"
                      autoFocus
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      onBlur={() => setNameTouched(true)}
                      placeholder="Ej. Andrea Villacís"
                      aria-invalid={Boolean(nameError)}
                      className={`w-full px-4 py-3 rounded-lg border text-sm text-[#121C4E] placeholder:text-[#94A3B8] transition-colors ${
                        nameError
                          ? 'border-[#DC2626] bg-[#FEF2F2]/40'
                          : 'border-[#E2E6F0] bg-white hover:border-[#CBD5E1]'
                      }`}
                    />
                    {nameError && (
                      <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#DC2626]">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>{nameError}</span>
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={isJoining}
                    className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-[#D2006E] hover:bg-[#B0005B] disabled:opacity-60 text-white font-display text-sm font-semibold transition-colors cursor-pointer"
                  >
                    {isJoining ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Ingresando a la sesión...
                      </>
                    ) : (
                      'Entrar y ordenar mis 12 bloques'
                    )}
                  </button>
                </form>

                <div className="mt-6 pt-5 border-t border-[#E2E6F0] flex flex-wrap items-center justify-between gap-2 text-xs text-[#525F7F]">
                  <span>
                    {snapshot?.sessionName ? (
                      <>
                        Sesión: <strong className="text-[#121C4E]">{snapshot.sessionName}</strong> ·{' '}
                      </>
                    ) : null}
                    Facilitador:{' '}
                    <strong className="text-[#121C4E]">
                      {snapshot?.facilitator?.name ?? 'Pendiente de iniciar'}
                    </strong>
                  </span>
                  <span className="tabular-nums">
                    {snapshot?.participants.length ?? 0}{' '}
                    {(snapshot?.participants.length ?? 0) === 1
                      ? 'participante en sala'
                      : 'participantes en sala'}
                  </span>
                </div>
              </div>
            )}
          </div>
        ) : (
          /* Step 2: Active Participant Tower Workspace */
          <div className="space-y-6">
            {/* Workspace Header */}
            <div className="bg-white rounded-2xl border border-[#E2E6F0] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="font-display text-xs font-bold text-[#D2006E] mb-1">
                  Panel Participante
                </p>
                <h1 className="font-display text-xl sm:text-2xl font-extrabold text-[#121C4E] tracking-tight">
                  Hola, {currentParticipant.name}
                </h1>
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#525F7F] mt-1.5">
                  {snapshot?.sessionName && (
                    <>
                      <span>
                        Sesión: <strong className="text-[#121C4E]">{snapshot.sessionName}</strong>
                      </span>
                      <span aria-hidden="true">·</span>
                    </>
                  )}
                  <span>
                    Facilitador:{' '}
                    <strong className="text-[#121C4E]">
                      {snapshot?.facilitator?.name ?? 'En espera'}
                    </strong>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {isResultsPublished ? (
                      <strong className="text-[#D2006E]">Resultados publicados (bloqueado)</strong>
                    ) : isSavingOrder ? (
                      <span className="inline-flex items-center gap-1 text-[#121C4E]">
                        <Loader2 className="w-3 h-3 animate-spin" />
                        Sincronizando orden...
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[#15733D]">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Orden sincronizado
                      </span>
                    )}
                  </span>
                </div>
              </div>

              {!isResultsPublished && (
                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  {waitingForFacilitator && (
                    <button
                      type="button"
                      onClick={handleLeaveSession}
                      disabled={isLeaving}
                      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-[#D2006E]/35 bg-white hover:bg-[#FDF2F8] text-[#D2006E] text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
                    >
                      {isLeaving ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <LogOut className="w-4 h-4" />
                      )}
                      {isLeaving ? 'Saliendo...' : 'Salir de la sala'}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleResetOrder}
                    disabled={isResettingOrder || isLeaving}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-[#E2E6F0] bg-white hover:bg-[#F6F7FA] text-[#121C4E] text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
                  >
                    {isResettingOrder ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <RotateCcw className="w-4 h-4" />
                    )}
                    Restablecer orden
                  </button>
                </div>
              )}
            </div>

            {waitingForFacilitator && (
              <div className="bg-white rounded-2xl border border-[#121C4E]/20 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-lg bg-[#EEF1F8] text-[#121C4E] flex items-center justify-center shrink-0">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="font-display text-sm font-bold text-[#121C4E]">
                      Esperando a que el facilitador inicie la sesión
                    </p>
                    <p className="text-xs sm:text-sm text-[#525F7F] mt-0.5 leading-relaxed">
                      Ingresaste antes de que comenzara la sala. Puedes ir ordenando tus bloques
                      mientras esperas o salir de la sala si lo prefieres; cuando el facilitador
                      empiece podrás decidir si continuar.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {isResultsPublished ? (
              /* Locked State + Consolidated Tower View */
              <div className="bg-white rounded-2xl border border-[#E2E6F0] p-5 sm:p-7 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E2E6F0]">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#FDF2F8] text-[#D2006E] flex items-center justify-center shrink-0">
                      <Lock className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="font-display text-lg font-bold text-[#121C4E]">
                        Votación finalizada por el facilitador
                      </h2>
                      <p className="text-sm text-[#525F7F] mt-0.5">
                        {currentParticipant.excludedFromResults
                          ? 'Como tu torre permaneció en el orden inicial sin cambios, el facilitador te marcó como que dejaste de participar para no afectar los resultados del grupo.'
                          : 'Ya no es posible mover los bloques. Explora cómo quedó la torre consolidada del equipo.'}
                      </p>
                    </div>
                  </div>

                  {/* Interactive Segmented Tab Control */}
                  <div className="inline-flex items-center p-1 rounded-lg bg-[#F6F7FA] border border-[#E2E6F0] shrink-0 self-start">
                    <button
                      type="button"
                      onClick={() => setResultsTab('consolidated')}
                      className={`px-3.5 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                        resultsTab === 'consolidated'
                          ? 'bg-white text-[#121C4E] shadow-2xs'
                          : 'text-[#525F7F] hover:text-[#121C4E]'
                      }`}
                    >
                      Torre consolidada
                    </button>
                    <button
                      type="button"
                      onClick={() => setResultsTab('personal')}
                      className={`px-3.5 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                        resultsTab === 'personal'
                          ? 'bg-white text-[#121C4E] shadow-2xs'
                          : 'text-[#525F7F] hover:text-[#121C4E]'
                      }`}
                    >
                      Mi selección
                    </button>
                  </div>
                </div>

                {resultsTab === 'consolidated' ? (
                  <ConsolidatedTower
                    blocks={snapshot?.consolidated ?? []}
                    totalParticipants={includedParticipantsCount}
                  />
                ) : (
                  <DraggableTower
                    order={localOrder}
                    locked={true}
                    onReorder={handleReorder}
                    onMoveStep={handleMoveStep}
                    onSelectPrinciple={(principle, position) =>
                      setSelectedPrinciple({ principle, position })
                    }
                  />
                )}
              </div>
            ) : (
              /* Active Draggable 12-Block Tower */
              <div className="bg-white rounded-2xl border border-[#E2E6F0] p-5 sm:p-7 space-y-5">
                <div className="pb-4 border-b border-[#E2E6F0]">
                  <h2 className="font-display text-lg font-bold text-[#121C4E]">
                    Ordena tu torre de 12 principios
                  </h2>
                  <p className="text-sm text-[#525F7F] mt-1">
                    Arrastra los bloques hacia arriba para darles mayor prioridad o hacia abajo para
                    menor prioridad. Haz clic en cualquier principio para consultar su explicación y
                    luego volver a ordenar tu torre.
                  </p>
                </div>

                <DraggableTower
                  order={localOrder}
                  locked={false}
                  onReorder={handleReorder}
                  onMoveStep={handleMoveStep}
                  onSelectPrinciple={(principle, position) =>
                    setSelectedPrinciple({ principle, position })
                  }
                />
              </div>
            )}
          </div>
        )}
      </main>
      <Footer />

      {/* Session Started Decision Modal for Early Participants */}
      {needsContinueDecision && snapshot?.facilitator && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="session-started-title"
          className="fixed inset-0 z-50 bg-[#121C4E]/55 backdrop-blur-[2px] flex items-center justify-center p-4 sm:p-6"
        >
          <div className="w-full max-w-lg rounded-2xl bg-white border border-[#D2006E]/35 shadow-2xl overflow-hidden">
            <div className="px-6 sm:px-7 pt-6 pb-5 space-y-4">
              <div className="flex items-start gap-3.5">
                <div className="w-11 h-11 rounded-xl bg-[#FDF2F8] text-[#D2006E] flex items-center justify-center shrink-0">
                  <Play className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-display text-xs font-bold text-[#D2006E]">
                    El facilitador inició la sesión
                  </p>
                  <h2
                    id="session-started-title"
                    className="font-display text-xl font-extrabold text-[#121C4E] mt-0.5"
                  >
                    {snapshot.sessionName || 'Retrospectiva de los principios de agilidad'}
                  </h2>
                </div>
              </div>

              <p className="text-sm text-[#525F7F] leading-relaxed">
                <strong className="text-[#121C4E]">{snapshot.facilitator.name}</strong> acaba de
                abrir la dinámica. Como ingresaste antes de que comenzara la sesión, decide si
                deseas continuar participando con tu torre o salir de la sala.
              </p>
            </div>

            <div className="px-6 sm:px-7 py-4 bg-[#F6F7FA] border-t border-[#E2E6F0] flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-3">
              <button
                type="button"
                onClick={handleLeaveSession}
                disabled={isLeaving || isConfirmingContinue}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-[#E2E6F0] bg-white hover:bg-[#FDF2F8] hover:border-[#D2006E]/35 text-[#525F7F] hover:text-[#D2006E] text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer disabled:opacity-50"
              >
                {isLeaving ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Saliendo...
                  </>
                ) : (
                  <>
                    <LogOut className="w-4 h-4" />
                    Salir de la sala
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleConfirmContinuation}
                disabled={isConfirmingContinue || isLeaving}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#D2006E] hover:bg-[#B0005B] disabled:opacity-50 text-white font-display text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
              >
                {isConfirmingContinue ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Confirmando...
                  </>
                ) : (
                  <>
                    Continuar en la sesión
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      <PrincipleDetailModal
        principle={selectedPrinciple?.principle ?? null}
        currentPosition={selectedPrinciple?.position}
        onClose={() => setSelectedPrinciple(null)}
      />
    </div>
  );
}
