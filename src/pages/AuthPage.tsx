import { AlertCircle, ArrowRight, Loader2, Lock, ShieldCheck, Users } from 'lucide-react';
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Footer } from '../components/Footer';
import { Navbar } from '../components/Navbar';
import { useSession } from '../context/SessionContext';

export function AuthPage() {
  const navigate = useNavigate();
  const {
    snapshot,
    isLoading,
    isCurrentUserFacilitator,
    currentParticipant,
    startFacilitatorSession,
  } = useSession();

  const [facilitatorName, setFacilitatorName] = useState('');
  const [sessionName, setSessionName] = useState('');
  const [touched, setTouched] = useState<{ facilitatorName: boolean; sessionName: boolean }>({
    facilitatorName: false,
    sessionName: false,
  });
  const [submittingFacilitator, setSubmittingFacilitator] = useState(false);
  const [navigatingParticipant, setNavigatingParticipant] = useState(false);

  const facilitatorTakenByOther = Boolean(snapshot?.facilitator && !isCurrentUserFacilitator);
  const facilitatorNameError =
    touched.facilitatorName && facilitatorName.trim().length < 2
      ? 'Ingresa tu nombre de facilitador (mínimo 2 caracteres).'
      : '';
  const sessionNameError =
    touched.sessionName && sessionName.trim().length < 2
      ? 'Ingresa el nombre de la sesión (mínimo 2 caracteres).'
      : touched.sessionName && sessionName.trim().length > 100
        ? 'El nombre de la sesión no puede superar los 100 caracteres.'
        : '';

  const handleFacilitatorSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (isCurrentUserFacilitator) {
      navigate('/admin');
      return;
    }

    setTouched({ facilitatorName: true, sessionName: true });
    if (
      facilitatorName.trim().length < 2 ||
      sessionName.trim().length < 2 ||
      sessionName.trim().length > 100
    ) {
      toast.error('Completa tu nombre y el nombre de la sesión para iniciar como facilitador.');
      return;
    }

    setSubmittingFacilitator(true);
    try {
      await startFacilitatorSession(facilitatorName.trim(), sessionName.trim());
      toast.success(`Sesión "${sessionName.trim()}" iniciada. Ya puedes recibir participantes.`);
      navigate('/admin');
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'No se pudo iniciar como facilitador.';
      toast.error(msg);
    } finally {
      setSubmittingFacilitator(false);
    }
  };

  const handleParticipantEnter = () => {
    setNavigatingParticipant(true);
    window.setTimeout(() => {
      navigate('/participante');
    }, 150);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F7FA] text-[#121C4E]">
      <Navbar />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div className="max-w-2xl mb-10">
          <p className="font-display text-sm font-bold text-[#D2006E] mb-2">
            Acceso a la retrospectiva
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#121C4E] tracking-tight mb-3">
            Elige cómo ingresar a la sesión
          </h1>
          <p className="text-sm sm:text-base text-[#525F7F] leading-relaxed">
            Selecciona tu rol para participar. Si ya existe un facilitador liderando la dinámica,
            solo permanecerá habilitado el ingreso como participante.
          </p>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[0, 1].map((skeleton) => (
              <div
                key={skeleton}
                className="bg-white rounded-2xl border border-[#E2E6F0] p-7 h-72 animate-pulse"
              >
                <div className="w-11 h-11 rounded-xl bg-[#E2E6F0] mb-5" />
                <div className="h-6 w-40 bg-[#E2E6F0] rounded mb-3" />
                <div className="h-4 w-full bg-[#F6F7FA] rounded mb-2" />
                <div className="h-4 w-3/4 bg-[#F6F7FA] rounded" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
            {/* Facilitador Card */}
            <section
              aria-disabled={facilitatorTakenByOther}
              className={`rounded-2xl border p-7 flex flex-col justify-between transition-colors ${
                facilitatorTakenByOther
                  ? 'bg-[#F6F7FA] border-[#E2E6F0] opacity-85'
                  : 'bg-white border-[#E2E6F0]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-3 mb-5">
                  <div
                    className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                      facilitatorTakenByOther
                        ? 'bg-[#E2E6F0] text-[#64748B]'
                        : 'bg-[#121C4E] text-white'
                    }`}
                  >
                    {facilitatorTakenByOther ? (
                      <Lock className="w-5 h-5" />
                    ) : (
                      <ShieldCheck className="w-5 h-5" />
                    )}
                  </div>
                  <span className="text-xs font-medium text-[#525F7F]">
                    {facilitatorTakenByOther
                      ? 'No disponible · Sesión activa'
                      : isCurrentUserFacilitator
                        ? 'Tu sesión activa'
                        : 'Rol administrador'}
                  </span>
                </div>

                <h2 className="font-display text-xl font-bold text-[#121C4E] mb-2">
                  Ingresar como Facilitador
                </h2>
                <p className="text-sm text-[#525F7F] leading-relaxed mb-6">
                  Modera la retrospectiva, visualiza a los participantes conectados, publica la
                  torre consolidada y finaliza la sesión cuando concluyan.
                </p>

                {facilitatorTakenByOther ? (
                  <div className="rounded-xl bg-white border border-[#E2E6F0] p-4 text-sm text-[#525F7F] space-y-1">
                    <p className="font-semibold text-[#121C4E] flex items-center gap-2">
                      <Lock className="w-4 h-4 text-[#D2006E] shrink-0" />
                      Facilitador ya conectado
                    </p>
                    <p className="text-xs leading-relaxed">
                      <strong>{snapshot?.facilitator?.name}</strong> está facilitando la sesión
                      actual. Para sumarte a esta retrospectiva, ingresa como participante.
                    </p>
                  </div>
                ) : isCurrentUserFacilitator ? (
                  <div className="rounded-xl bg-[#FDF2F8] border border-[#D2006E]/25 p-4 text-sm text-[#121C4E] space-y-1">
                    <p>
                      Sesión activa:{' '}
                      <strong>{snapshot?.sessionName || 'Retrospectiva en curso'}</strong>
                    </p>
                    <p className="text-xs text-[#525F7F]">
                      Facilitador: {snapshot?.facilitator?.name}
                    </p>
                  </div>
                ) : (
                  <form
                    id="facilitator-form"
                    onSubmit={handleFacilitatorSubmit}
                    noValidate
                    className="space-y-4"
                  >
                    <div>
                      <label
                        htmlFor="auth-session-name"
                        className="block text-sm font-semibold text-[#121C4E] mb-1.5"
                      >
                        Nombre de la sesión <span className="text-[#D2006E]">*</span>
                      </label>
                      <input
                        id="auth-session-name"
                        type="text"
                        value={sessionName}
                        onChange={(e) => setSessionName(e.target.value)}
                        onBlur={() => setTouched((prev) => ({ ...prev, sessionName: true }))}
                        placeholder="Ej. Retrospectiva Sprint 14 · Tribu Digital"
                        aria-invalid={Boolean(sessionNameError)}
                        className={`w-full px-3.5 py-2.5 rounded-lg border text-sm text-[#121C4E] placeholder:text-[#94A3B8] transition-colors ${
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
                        htmlFor="facilitator-name"
                        className="block text-sm font-semibold text-[#121C4E] mb-1.5"
                      >
                        Nombre del facilitador <span className="text-[#D2006E]">*</span>
                      </label>
                      <input
                        id="facilitator-name"
                        type="text"
                        value={facilitatorName}
                        onChange={(e) => setFacilitatorName(e.target.value)}
                        onBlur={() => setTouched((prev) => ({ ...prev, facilitatorName: true }))}
                        placeholder="Ej. Carlos Mendoza"
                        aria-invalid={Boolean(facilitatorNameError)}
                        className={`w-full px-3.5 py-2.5 rounded-lg border text-sm text-[#121C4E] placeholder:text-[#94A3B8] transition-colors ${
                          facilitatorNameError
                            ? 'border-[#DC2626] bg-[#FEF2F2]/40'
                            : 'border-[#E2E6F0] bg-white hover:border-[#CBD5E1]'
                        }`}
                      />
                      {facilitatorNameError && (
                        <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#DC2626]">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                          <span>{facilitatorNameError}</span>
                        </p>
                      )}
                    </div>
                  </form>
                )}
              </div>

              <div className="pt-6 mt-6 border-t border-[#E2E6F0]">
                {facilitatorTakenByOther ? (
                  <button
                    type="button"
                    disabled
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#E2E6F0] text-[#64748B] font-display text-sm font-semibold cursor-not-allowed"
                  >
                    <Lock className="w-4 h-4" />
                    Acceso de facilitador ocupado
                  </button>
                ) : isCurrentUserFacilitator ? (
                  <button
                    type="button"
                    onClick={() => navigate('/admin')}
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#121C4E] hover:bg-[#1E2B6B] text-white font-display text-sm font-semibold transition-colors cursor-pointer"
                  >
                    Volver a mi panel facilitador
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="submit"
                    form="facilitator-form"
                    disabled={submittingFacilitator}
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#121C4E] hover:bg-[#1E2B6B] disabled:opacity-60 text-white font-display text-sm font-semibold transition-colors cursor-pointer"
                  >
                    {submittingFacilitator ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Iniciando sesión...
                      </>
                    ) : (
                      <>
                        Entrar como Facilitador
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                )}
              </div>
            </section>

            {/* Participante Card */}
            <section className="bg-white rounded-2xl border border-[#D2006E]/35 p-7 flex flex-col justify-between shadow-2xs">
              <div>
                <div className="flex items-center justify-between gap-3 mb-5">
                  <div className="w-12 h-12 rounded-xl bg-[#D2006E] text-white flex items-center justify-center">
                    <Users className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-semibold text-[#D2006E]">
                    {snapshot?.participants.length
                      ? `${snapshot.participants.length} ${
                          snapshot.participants.length === 1 ? 'participante' : 'participantes'
                        } en sala`
                      : 'Acceso habilitado'}
                  </span>
                </div>

                <h2 className="font-display text-xl font-bold text-[#121C4E] mb-2">
                  Ingresar como Participante
                </h2>
                <p className="text-sm text-[#525F7F] leading-relaxed mb-6">
                  Registra tu nombre para sumarte a la dinámica, arrastra y ordena tu torre con los
                  12 principios de agilidad y conoce el resultado consolidado del equipo.
                </p>

                <div className="rounded-xl bg-[#F6F7FA] border border-[#E2E6F0] p-4 space-y-2 text-xs text-[#525F7F]">
                  <p className="font-semibold text-[#121C4E] text-sm">
                    {currentParticipant
                      ? `Ya estás registrado como ${currentParticipant.name}`
                      : 'Estado de la sala'}
                  </p>
                  <p className="leading-relaxed">
                    {snapshot?.facilitator
                      ? `${snapshot.sessionName ? `Sesión: ${snapshot.sessionName} · ` : ''}Facilitador activo: ${snapshot.facilitator.name}. ${
                          snapshot.status === 'results'
                            ? 'Los resultados consolidados ya están visibles.'
                            : 'La votación está abierta para ordenar tu torre.'
                        }`
                      : 'Puedes ingresar y preparar tu orden incluso antes de que el facilitador inicie la sala.'}
                  </p>
                </div>
              </div>

              <div className="pt-6 mt-6 border-t border-[#E2E6F0]">
                <button
                  type="button"
                  onClick={handleParticipantEnter}
                  disabled={navigatingParticipant}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#D2006E] hover:bg-[#B0005B] disabled:opacity-60 text-white font-display text-sm font-semibold transition-colors cursor-pointer"
                >
                  {navigatingParticipant ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Ingresando...
                    </>
                  ) : (
                    <>
                      {currentParticipant ? 'Volver a mi torre' : 'Entrar como Participante'}
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </section>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
