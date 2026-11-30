import {
  AlertCircle,
  ArrowRight,
  BarChart3,
  Download,
  Loader2,
  Lock,
  Power,
  ShieldCheck,
  Users,
} from 'lucide-react';
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { ConsolidatedTower } from '../components/ConsolidatedTower';
import { FloatingParticipantsStage } from '../components/FloatingParticipantsStage';
import { Footer } from '../components/Footer';
import { Navbar } from '../components/Navbar';
import { useSession } from '../context/SessionContext';
import { exportConsolidatedResultsPdf } from '../utils/exportResultsPdf';

export function FacilitatorPage() {
  const navigate = useNavigate();
  const {
    snapshot,
    isLoading,
    isCurrentUserFacilitator,
    startFacilitatorSession,
    publishResults,
    endSession,
  } = useSession();

  const [sessionNameInput, setSessionNameInput] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [touched, setTouched] = useState<{ sessionName: boolean; name: boolean }>({
    sessionName: false,
    name: false,
  });
  const [isStarting, setIsStarting] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [confirmEndOpen, setConfirmEndOpen] = useState(false);
  const [isEnding, setIsEnding] = useState(false);

  const facilitatorTakenByOther = Boolean(snapshot?.facilitator && !isCurrentUserFacilitator);
  const isResultsPublished = snapshot?.status === 'results';
  const participants = snapshot?.participants ?? [];
  const reorderedCount = participants.filter((p) => p.hasReordered).length;

  const sessionDateFormatted = snapshot?.startedAt
    ? new Intl.DateTimeFormat('es-EC', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }).format(new Date(snapshot.startedAt))
    : '';

  const sessionNameError =
    touched.sessionName && sessionNameInput.trim().length < 2
      ? 'Ingresa el nombre de la sesión (mínimo 2 caracteres).'
      : touched.sessionName && sessionNameInput.trim().length > 100
        ? 'El nombre de la sesión no puede superar los 100 caracteres.'
        : '';

  const nameError =
    touched.name && nameInput.trim().length < 2
      ? 'Ingresa tu nombre de facilitador (mínimo 2 caracteres).'
      : '';

  const handleStartFacilitator = async (event: React.FormEvent) => {
    event.preventDefault();
    setTouched({ sessionName: true, name: true });
    if (
      sessionNameInput.trim().length < 2 ||
      sessionNameInput.trim().length > 100 ||
      nameInput.trim().length < 2
    ) {
      toast.error('Completa el nombre de la sesión y tu nombre de facilitador.');
      return;
    }

    setIsStarting(true);
    try {
      await startFacilitatorSession(nameInput.trim(), sessionNameInput.trim());
      toast.success(`Sesión "${sessionNameInput.trim()}" abierta. Ya puedes recibir participantes.`);
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'No fue posible abrir la sesión.';
      toast.error(msg);
    } finally {
      setIsStarting(false);
    }
  };

  const handleDownloadPdf = () => {
    if (!snapshot || !isResultsPublished) return;
    setIsExportingPdf(true);
    try {
      exportConsolidatedResultsPdf({
        sessionName: snapshot.sessionName || 'Retrospectiva de los principios de agilidad',
        facilitatorName: snapshot.facilitator?.name || 'Facilitador',
        sessionDate: snapshot.startedAt ? new Date(snapshot.startedAt) : new Date(),
        blocks: snapshot.consolidated,
        participants: snapshot.participants,
      });
      toast.success('Archivo PDF con el resultado consolidado descargado.');
    } catch (error) {
      console.error('Error generating PDF:', error);
      toast.error('No se pudo generar el archivo PDF. Intenta nuevamente.');
    } finally {
      window.setTimeout(() => setIsExportingPdf(false), 250);
    }
  };

  const handleShowResults = async () => {
    if (participants.length === 0) {
      toast.error('Aún no hay participantes en la sesión para consolidar resultados.');
      return;
    }

    setIsPublishing(true);
    try {
      await publishResults();
      toast.success('Resultados consolidados publicados. Las torres de participantes fueron bloqueadas.');
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'No se pudieron mostrar los resultados.';
      toast.error(msg);
    } finally {
      setIsPublishing(false);
    }
  };

  const handleConfirmEndSession = async () => {
    setIsEnding(true);
    try {
      await endSession();
      setConfirmEndOpen(false);
      toast.success('Sesión finalizada. Un nuevo facilitador y nuevos participantes pueden comenzar desde cero.');
      navigate('/acceso');
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'No se pudo terminar la sesión.';
      toast.error(msg);
    } finally {
      setIsEnding(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F7FA] text-[#121C4E]">
      <Navbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12">
        {isLoading ? (
          <div className="bg-white rounded-2xl border border-[#E2E6F0] p-8 space-y-6 animate-pulse">
            <div className="h-8 w-72 bg-[#E2E6F0] rounded" />
            <div className="h-96 bg-[#F6F7FA] rounded-2xl border border-[#E2E6F0]" />
          </div>
        ) : facilitatorTakenByOther ? (
          /* Another facilitator already owns the active session */
          <div className="max-w-xl mx-auto bg-white rounded-2xl border border-[#E2E6F0] p-8 text-center space-y-5">
            <div className="w-12 h-12 rounded-xl bg-[#FDF2F8] text-[#D2006E] flex items-center justify-center mx-auto">
              <Lock className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-extrabold text-[#121C4E]">
                Sesión de facilitador en curso
              </h1>
              <p className="text-sm text-[#525F7F] mt-2 leading-relaxed">
                <strong>{snapshot?.facilitator?.name}</strong> ya inició sesión como facilitador.
                Mientras la sesión siga activa, únicamente está habilitado el ingreso como
                participante.
              </p>
            </div>
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                to="/participante"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#D2006E] hover:bg-[#B0005B] text-white font-display text-sm font-semibold transition-colors whitespace-nowrap"
              >
                Ingresar como Participante
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/"
                className="w-full sm:w-auto inline-flex items-center justify-center px-5 py-3 rounded-lg border border-[#E2E6F0] text-sm font-semibold text-[#121C4E] hover:bg-[#F6F7FA] transition-colors whitespace-nowrap"
              >
                Volver al inicio
              </Link>
            </div>
          </div>
        ) : !isCurrentUserFacilitator ? (
          /* No facilitator active yet: direct start form */
          <div className="max-w-xl mx-auto bg-white rounded-2xl border border-[#E2E6F0] p-7 sm:p-9">
            <div className="w-12 h-12 rounded-xl bg-[#121C4E] text-white flex items-center justify-center mb-5">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <p className="font-display text-sm font-bold text-[#D2006E] mb-1.5">
              Panel Facilitador
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#121C4E] tracking-tight mb-3">
              Inicia una nueva sesión de retrospectiva
            </h1>
            <p className="text-sm text-[#525F7F] leading-relaxed mb-7">
              Al iniciar sesión como facilitador quedarás a cargo de la sala y el acceso para otros
              facilitadores quedará bloqueado hasta que finalices la dinámica.
            </p>

            <form onSubmit={handleStartFacilitator} noValidate className="space-y-5">
              <div>
                <label
                  htmlFor="admin-session-name"
                  className="block text-sm font-semibold text-[#121C4E] mb-1.5"
                >
                  Nombre de la sesión <span className="text-[#D2006E]">*</span>
                </label>
                <input
                  id="admin-session-name"
                  type="text"
                  autoFocus
                  value={sessionNameInput}
                  onChange={(e) => setSessionNameInput(e.target.value)}
                  onBlur={() => setTouched((prev) => ({ ...prev, sessionName: true }))}
                  placeholder="Ej. Retrospectiva Sprint 14 · Tribu Digital"
                  aria-invalid={Boolean(sessionNameError)}
                  className={`w-full px-4 py-3 rounded-lg border text-sm text-[#121C4E] placeholder:text-[#94A3B8] transition-colors ${
                    sessionNameError
                      ? 'border-[#DC2626] bg-[#FEF2F2]/40'
                      : 'border-[#E2E6F0] bg-white hover:border-[#CBD5E1]'
                  }`}
                />
                {sessionNameError && (
                  <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#DC2626]">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{sessionNameError}</span>
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="admin-facilitator-name"
                  className="block text-sm font-semibold text-[#121C4E] mb-1.5"
                >
                  Nombre del facilitador <span className="text-[#D2006E]">*</span>
                </label>
                <input
                  id="admin-facilitator-name"
                  type="text"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  onBlur={() => setTouched((prev) => ({ ...prev, name: true }))}
                  placeholder="Ej. Roberto Salgado"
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
                disabled={isStarting}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-[#121C4E] hover:bg-[#1E2B6B] disabled:opacity-60 text-white font-display text-sm font-semibold transition-colors cursor-pointer"
              >
                {isStarting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Abriendo sesión...
                  </>
                ) : (
                  <>
                    Iniciar sesión como Facilitador
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </div>
        ) : (
          /* Active Facilitator Dashboard */
          <div className="space-y-6">
            {/* Control Bar */}
            <div className="bg-white rounded-2xl border border-[#E2E6F0] p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
              <div>
                <p className="font-display text-xs font-bold text-[#D2006E] mb-1">
                  Panel Facilitador
                </p>
                <h1 className="font-display text-2xl font-extrabold text-[#121C4E] tracking-tight">
                  {snapshot?.sessionName || 'Retrospectiva en curso'}
                </h1>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-[#525F7F] mt-1.5 tabular-nums">
                  <span>
                    Facilitador:{' '}
                    <strong className="text-[#121C4E]">{snapshot?.facilitator?.name}</strong>
                  </span>
                  {sessionDateFormatted && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{sessionDateFormatted}</span>
                    </>
                  )}
                  <span aria-hidden="true">·</span>
                  <span>
                    Participantes: <strong className="text-[#121C4E]">{participants.length}</strong>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    Estado:{' '}
                    <strong className={isResultsPublished ? 'text-[#D2006E]' : 'text-[#15733D]'}>
                      {isResultsPublished ? 'Resultados publicados' : 'Votación abierta'}
                    </strong>
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                {!isResultsPublished ? (
                  <button
                    type="button"
                    onClick={handleShowResults}
                    disabled={isPublishing}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#D2006E] hover:bg-[#B0005B] disabled:opacity-60 text-white font-display text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
                  >
                    {isPublishing ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Consolidando...
                      </>
                    ) : (
                      <>
                        <BarChart3 className="w-4 h-4" />
                        Mostrar resultados
                      </>
                    )}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleDownloadPdf}
                    disabled={isExportingPdf}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#D2006E] hover:bg-[#B0005B] disabled:opacity-60 text-white font-display text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
                  >
                    {isExportingPdf ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Generando PDF...
                      </>
                    ) : (
                      <>
                        <Download className="w-4 h-4" />
                        Descargar PDF
                      </>
                    )}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setConfirmEndOpen(true)}
                  disabled={isEnding}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg border border-[#121C4E]/25 bg-white hover:bg-[#121C4E] hover:text-white text-[#121C4E] font-display text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer disabled:opacity-60"
                >
                  <Power className="w-4 h-4" />
                  Terminar la sesión
                </button>
              </div>
            </div>

            {/* Inline Confirmation Banner for Ending Session (replaces window.confirm) */}
            {confirmEndOpen && (
              <div
                role="alertdialog"
                aria-labelledby="confirm-end-title"
                className="bg-white rounded-2xl border border-[#D2006E]/45 p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm"
              >
                <div className="space-y-1">
                  <h2 id="confirm-end-title" className="font-display text-base font-bold text-[#121C4E]">
                    ¿Seguro que deseas terminar la sesión actual?
                  </h2>
                  <p className="text-sm text-[#525F7F]">
                    Se reiniciará toda la dinámica desde cero, se limpiarán los participantes y
                    quedará habilitado el ingreso para un nuevo facilitador.
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={() => setConfirmEndOpen(false)}
                    disabled={isEnding}
                    className="px-4 py-2.5 rounded-lg border border-[#E2E6F0] text-sm font-semibold text-[#525F7F] hover:text-[#121C4E] hover:bg-[#F6F7FA] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmEndSession}
                    disabled={isEnding}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#D2006E] hover:bg-[#B0005B] disabled:opacity-60 text-white text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
                  >
                    {isEnding ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Finalizando...
                      </>
                    ) : (
                      'Sí, terminar sesión'
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* Main Viewport: Floating Participants Stage OR Consolidated 12-Block Tower */}
            {!isResultsPublished ? (
              <div className="space-y-5">
                {/* Summary Strip */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="bg-white rounded-xl border border-[#E2E6F0] px-5 py-4">
                    <p className="text-xs text-[#525F7F] mb-1">Participantes en sala</p>
                    <p className="font-display text-2xl font-extrabold text-[#121C4E] tabular-nums">
                      {participants.length}
                    </p>
                  </div>
                  <div className="bg-white rounded-xl border border-[#E2E6F0] px-5 py-4">
                    <p className="text-xs text-[#525F7F] mb-1">Con bloques reorganizados</p>
                    <p className="font-display text-2xl font-extrabold text-[#D2006E] tabular-nums">
                      {reorderedCount}{' '}
                      <span className="text-sm font-normal text-[#525F7F]">
                        de {participants.length}
                      </span>
                    </p>
                  </div>
                  <div className="bg-white rounded-xl border border-[#E2E6F0] px-5 py-4">
                    <p className="text-xs text-[#525F7F] mb-1">Estado de bloques</p>
                    <p className="font-display text-lg font-bold text-[#121C4E] mt-1">
                      Editables por el equipo
                    </p>
                  </div>
                </div>

                {/* Floating Participants Canvas */}
                <FloatingParticipantsStage participants={participants} />
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Consolidated Tower (Main) */}
                <div className="lg:col-span-8 bg-white rounded-2xl border border-[#E2E6F0] p-5 sm:p-7 space-y-5">
                  <div>
                    <p className="font-display text-xs font-bold text-[#D2006E] mb-1">
                      Resultados consolidados
                    </p>
                    <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#121C4E]">
                      Torre de los 12 principios del equipo
                    </h2>
                    <p className="text-sm text-[#525F7F] mt-1">
                      Ordenada desde el principio que la mayoría colocó en primer lugar hasta la
                      base. En caso de empate, los bloques se apilan usando su número de principio
                      de arriba hacia abajo.
                    </p>
                  </div>

                  <ConsolidatedTower
                    blocks={snapshot?.consolidated ?? []}
                    totalParticipants={participants.length}
                  />
                </div>

                {/* Participant Roster Sidebar */}
                <aside className="lg:col-span-4 bg-white rounded-2xl border border-[#E2E6F0] p-5 sm:p-6 space-y-5">
                  <div className="flex items-center justify-between pb-3 border-b border-[#E2E6F0]">
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-[#D2006E]" />
                      <h3 className="font-display text-base font-bold text-[#121C4E]">
                        Participantes
                      </h3>
                    </div>
                    <span className="font-mono text-xs font-semibold text-[#525F7F] tabular-nums">
                      {participants.length} total
                    </span>
                  </div>

                  <ul className="divide-y divide-[#E2E6F0]">
                    {participants.map((p, index) => (
                      <li key={p.id} className="py-3 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#121C4E] truncate">{p.name}</p>
                          <p className="text-xs text-[#525F7F]">
                            {p.hasReordered ? 'Orden personalizado' : 'Mantuvo orden inicial'}
                          </p>
                        </div>
                        <span className="font-mono text-xs text-[#525F7F] tabular-nums shrink-0">
                          #{String(index + 1).padStart(2, '0')}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <div className="pt-3 border-t border-[#E2E6F0] text-xs text-[#525F7F] leading-relaxed">
                    Las pantallas de todos los participantes están bloqueadas mostrando este
                    resultado consolidado. Selecciona{' '}
                    <strong className="text-[#121C4E]">Terminar la sesión</strong> para habilitar un
                    nuevo ciclo desde cero.
                  </div>
                </aside>
              </div>
            )}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
