import { AlertCircle, ArrowRight, CheckCircle2, Loader2, Mail, Send } from 'lucide-react';
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { Navbar } from '../components/Navbar';
import { WhatsAppButton } from '../components/WhatsAppButton';
import { AGILE_PRINCIPLES } from '../shared/principles';

interface ContactFormValues {
  name: string;
  email: string;
  organization: string;
  message: string;
}

interface ContactFormErrors {
  name?: string;
  email?: string;
  message?: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function LandingPage() {
  const [form, setForm] = useState<ContactFormValues>({
    name: '',
    email: '',
    organization: '',
    message: '',
  });
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [errors, setErrors] = useState<ContactFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedInfo, setSubmittedInfo] = useState<{
    recipient: string;
    deliveredVia: 'smtp' | 'formsubmit' | 'mailto_fallback';
    mailtoUrl: string;
  } | null>(null);

  const validate = (values: ContactFormValues): ContactFormErrors => {
    const nextErrors: ContactFormErrors = {};
    if (values.name.trim().length < 2) {
      nextErrors.name = 'Ingresa tu nombre completo (mínimo 2 caracteres).';
    }
    if (!EMAIL_PATTERN.test(values.email.trim())) {
      nextErrors.email = 'Ingresa un correo electrónico válido.';
    }
    if (values.message.trim().length < 10) {
      nextErrors.message = 'Describe brevemente tu consulta o equipo (mínimo 10 caracteres).';
    }
    return nextErrors;
  };

  const handleFieldChange = (field: keyof ContactFormValues, value: string) => {
    const nextForm = { ...form, [field]: value };
    setForm(nextForm);
    if (touched[field]) {
      setErrors(validate(nextForm));
    }
  };

  const handleBlur = (field: keyof ContactFormValues) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    setErrors(validate(form));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setTouched({ name: true, email: true, message: true });
    const validationErrors = validate(form);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      toast.error('Revisa los campos resaltados antes de enviar el formulario.');
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'No se pudo enviar el mensaje.');
      }

      setSubmittedInfo({
        recipient: data.recipient || 'javier@powerflow.work',
        deliveredVia: data.deliveredVia || 'mailto_fallback',
        mailtoUrl: data.mailtoUrl || 'mailto:javier@powerflow.work',
      });
      setForm({ name: '', email: '', organization: '', message: '' });
      setTouched({});
      setErrors({});

      if (data.deliveredVia === 'mailto_fallback') {
        toast.success('Mensaje registrado. Haz clic en "Enviar por correo" para abrirlo hacia javier@powerflow.work.');
      } else {
        toast.success('Mensaje enviado correctamente a javier@powerflow.work.');
      }
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Ocurrió un error al enviar.';
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#121C4E]">
      <Navbar />

      <main className="flex-1">
        {/* Hero Section with hoa-logo-spanish.png as background */}
        <section
          id="inicio"
          className="relative overflow-hidden border-b border-[#E2E6F0] bg-[#FFFFFF]"
        >
          {/* Hero Background Image Layer */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden"
          >
            <img
              src="/assets/aistudio/hoa-logo-spanish_62537b4c.png"
              alt=""
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-contain object-center lg:object-right opacity-25 sm:opacity-35 lg:opacity-95 p-6 sm:p-10 lg:py-12 lg:pr-10 xl:pr-20"
            />
            {/* Calibrated directional scrim keeping left copy sharp while showing all four Heart of Agile diamonds */}
            <div className="absolute inset-0 bg-gradient-to-r from-white from-35% via-white/75 via-48% to-transparent to-62% hidden lg:block" />
            <div className="absolute inset-0 bg-white/72 lg:hidden" />
          </div>

          <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-20 sm:py-28 lg:py-32">
            <div className="max-w-xl">
              <p className="font-display text-sm font-bold text-[#D2006E] tracking-tight mb-4">
                Retrospectiva de los principios de agilidad
              </p>

              <h1
                className="font-display font-extrabold text-[#121C4E] tracking-tight leading-[1.08] mb-6"
                style={{ fontSize: 'clamp(2.2rem, 3.8vw, 3.35rem)' }}
              >
                Con cada retrospectiva evoluciona tu equipo para el alto desempeño
              </h1>

              <p className="text-base sm:text-lg text-[#525F7F] leading-relaxed max-w-lg mb-9">
                Evalúa en conjunto cómo aplica tu equipo los 12 principios del Manifiesto Ágil.
                Cada participante prioriza una torre interactiva de bloques y el facilitador
                consolida el consenso en tiempo real para enfocar la mejora continua.
              </p>

              <div className="flex flex-wrap items-center gap-5">
                <Link
                  to="/acceso"
                  className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-lg bg-[#D2006E] hover:bg-[#B0005B] text-white font-display text-sm sm:text-base font-semibold transition-colors whitespace-nowrap"
                >
                  Iniciar retrospectiva ahora
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </Link>

                <a
                  href="#dinamica"
                  className="text-sm font-semibold text-[#121C4E] hover:text-[#D2006E] transition-colors py-2 whitespace-nowrap"
                >
                  Conocer la dinámica
                </a>
              </div>

              <div className="mt-12 pt-6 border-t border-[#E2E6F0]/90 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm text-[#525F7F]">
                <span>
                  <strong className="font-semibold text-[#121C4E] tabular-nums">12</strong>{' '}
                  principios priorizables
                </span>
                <span aria-hidden="true">·</span>
                <span>Consolidación en tiempo real</span>
                <span aria-hidden="true">·</span>
                <span>Sin instalaciones para tu equipo</span>
              </div>
            </div>
          </div>
        </section>

        {/* How it works — Editorial 3-step breakdown */}
        <section id="dinamica" className="py-20 sm:py-24 bg-[#F6F7FA] border-b border-[#E2E6F0]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="max-w-2xl mb-14">
              <p className="font-display text-sm font-bold text-[#D2006E] mb-2">
                Dinámica colaborativa
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#121C4E] tracking-tight">
                Una conversación estructurada en tres momentos
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
              <div className="bg-white rounded-2xl border border-[#E2E6F0] p-7">
                <span className="font-mono text-sm font-semibold text-[#D2006E] tabular-nums block mb-4">
                  01
                </span>
                <h3 className="font-display text-lg font-bold text-[#121C4E] mb-2.5">
                  El facilitador abre la sala
                </h3>
                <p className="text-sm text-[#525F7F] leading-relaxed">
                  Un solo facilitador lidera la sesión desde su panel y observa en pantalla a cada
                  participante que se suma por nombre en tiempo real.
                </p>
              </div>

              <div className="bg-white rounded-2xl border border-[#E2E6F0] p-7">
                <span className="font-mono text-sm font-semibold text-[#D2006E] tabular-nums block mb-4">
                  02
                </span>
                <h3 className="font-display text-lg font-bold text-[#121C4E] mb-2.5">
                  Cada integrante ordena la torre
                </h3>
                <p className="text-sm text-[#525F7F] leading-relaxed">
                  Los participantes arrastran los 12 bloques hacia arriba o hacia abajo según el nivel
                  de aplicación o prioridad que perciben dentro del equipo.
                </p>
              </div>

              <div className="bg-white rounded-2xl border border-[#E2E6F0] p-7">
                <span className="font-mono text-sm font-semibold text-[#D2006E] tabular-nums block mb-4">
                  03
                </span>
                <h3 className="font-display text-lg font-bold text-[#121C4E] mb-2.5">
                  Resultados consolidados al instante
                </h3>
                <p className="text-sm text-[#525F7F] leading-relaxed">
                  Al mostrar resultados, las torres se bloquean y se revela la jerarquía colectiva
                  desde el principio más votado en la cima hasta la base, resolviendo empates con
                  total claridad.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* The 12 Agile Principles Showcase (faithful to corporate deck) */}
        <section id="principios" className="py-20 sm:py-24 bg-white border-b border-[#E2E6F0]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
              <div className="max-w-2xl">
                <p className="font-display text-sm font-bold text-[#D2006E] mb-2">
                  Cómo trabajamos · Agilidad
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#121C4E] tracking-tight">
                  Principios del Manifiesto Ágil
                </h2>
              </div>
              <p className="text-sm text-[#525F7F]">
                Fuente: Manifiesto Ágil, 12 principios (2001)
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {AGILE_PRINCIPLES.map((principle) => (
                <article
                  key={principle.id}
                  className="rounded-xl bg-[#F6F7FA] border border-[#E2E6F0] p-5 transition-colors hover:border-[#D2006E]/40"
                >
                  <span className="font-mono text-xs font-semibold text-[#D2006E] tabular-nums block mb-2">
                    {principle.code}
                  </span>
                  <h3 className="font-display text-base font-bold text-[#121C4E] mb-1.5">
                    {principle.title}
                  </h3>
                  <p className="text-sm text-[#525F7F] leading-relaxed">{principle.subtitle}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Contact Form Section */}
        <section id="contacto" className="py-20 sm:py-24 bg-[#F6F7FA]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
              {/* Left Editorial Context */}
              <div className="lg:col-span-5 space-y-5">
                <p className="font-display text-sm font-bold text-[#D2006E]">
                  Contacto y acompañamiento
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#121C4E] tracking-tight">
                  ¿Quieres facilitar esta dinámica con tus equipos?
                </h2>
                <p className="text-sm sm:text-base text-[#525F7F] leading-relaxed">
                  Déjanos tus datos si deseas adaptar la retrospectiva para tus células ágiles,
                  recibir una guía de facilitación o resolver dudas sobre la plataforma.
                </p>

                <div className="pt-4 border-t border-[#E2E6F0] space-y-3 text-sm text-[#525F7F]">
                  <div>
                    <span className="font-semibold text-[#121C4E] block">
                      Sesiones presenciales y remotas
                    </span>
                    <span>Diseñada para células de 4 a 40 participantes en simultáneo.</span>
                  </div>
                  <div>
                    <span className="font-semibold text-[#121C4E] block">
                      Enfoque práctico en resultados
                    </span>
                    <span>Identifica fortalezas y brechas concretas en menos de 20 minutos.</span>
                  </div>
                </div>
              </div>

              {/* Right Validated Contact Form */}
              <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E2E6F0] p-6 sm:p-8">
                {submittedInfo ? (
                  <div className="py-10 text-center space-y-4">
                    <div className="w-12 h-12 rounded-full bg-[#E8F7EE] text-[#15733D] flex items-center justify-center mx-auto">
                      <CheckCircle2 className="w-6 h-6" />
                    </div>
                    <h3 className="font-display text-xl font-bold text-[#121C4E]">
                      {submittedInfo.deliveredVia === 'mailto_fallback'
                        ? 'Mensaje listo para enviar'
                        : '¡Mensaje enviado correctamente!'}
                    </h3>
                    <p className="text-sm text-[#525F7F] max-w-md mx-auto leading-relaxed">
                      {submittedInfo.deliveredVia === 'mailto_fallback' ? (
                        <>
                          Tu consulta dirigida a{' '}
                          <strong className="text-[#121C4E]">{submittedInfo.recipient}</strong> fue
                          registrada. Puedes completarla directamente desde tu cliente de correo o
                          enviar otra consulta.
                        </>
                      ) : (
                        <>
                          Tu mensaje fue enviado a{' '}
                          <strong className="text-[#121C4E]">{submittedInfo.recipient}</strong>.
                          Nuestro equipo revisará tu solicitud y te responderá muy pronto.
                        </>
                      )}
                    </p>
                    <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                      {submittedInfo.deliveredVia === 'mailto_fallback' && (
                        <a
                          href={submittedInfo.mailtoUrl}
                          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#D2006E] hover:bg-[#B0005B] text-white text-sm font-semibold transition-colors whitespace-nowrap"
                        >
                          <Mail className="w-4 h-4" />
                          Enviar por correo a {submittedInfo.recipient}
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => setSubmittedInfo(null)}
                        className="px-5 py-2.5 rounded-lg border border-[#E2E6F0] text-sm font-semibold text-[#121C4E] hover:bg-[#F6F7FA] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Enviar otra consulta
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} noValidate className="space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label
                          htmlFor="contact-name"
                          className="block text-sm font-semibold text-[#121C4E] mb-1.5"
                        >
                          Nombre completo <span className="text-[#D2006E]">*</span>
                        </label>
                        <input
                          id="contact-name"
                          type="text"
                          value={form.name}
                          onChange={(e) => handleFieldChange('name', e.target.value)}
                          onBlur={() => handleBlur('name')}
                          placeholder="Ej. María José Paredes"
                          aria-invalid={Boolean(touched.name && errors.name)}
                          className={`w-full px-3.5 py-2.5 rounded-lg border text-sm text-[#121C4E] placeholder:text-[#94A3B8] transition-colors ${
                            touched.name && errors.name
                              ? 'border-[#DC2626] bg-[#FEF2F2]/40'
                              : 'border-[#E2E6F0] bg-white hover:border-[#CBD5E1]'
                          }`}
                        />
                        {touched.name && errors.name && (
                          <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#DC2626]">
                            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                            <span>{errors.name}</span>
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="contact-email"
                          className="block text-sm font-semibold text-[#121C4E] mb-1.5"
                        >
                          Correo electrónico <span className="text-[#D2006E]">*</span>
                        </label>
                        <input
                          id="contact-email"
                          type="email"
                          value={form.email}
                          onChange={(e) => handleFieldChange('email', e.target.value)}
                          onBlur={() => handleBlur('email')}
                          placeholder="nombre@empresa.com"
                          aria-invalid={Boolean(touched.email && errors.email)}
                          className={`w-full px-3.5 py-2.5 rounded-lg border text-sm text-[#121C4E] placeholder:text-[#94A3B8] transition-colors ${
                            touched.email && errors.email
                              ? 'border-[#DC2626] bg-[#FEF2F2]/40'
                              : 'border-[#E2E6F0] bg-white hover:border-[#CBD5E1]'
                          }`}
                        />
                        {touched.email && errors.email && (
                          <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#DC2626]">
                            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                            <span>{errors.email}</span>
                          </p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="contact-org"
                        className="block text-sm font-semibold text-[#121C4E] mb-1.5"
                      >
                        Equipo u organización
                      </label>
                      <input
                        id="contact-org"
                        type="text"
                        value={form.organization}
                        onChange={(e) => handleFieldChange('organization', e.target.value)}
                        placeholder="Ej. Tribu Canales Digitales"
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E6F0] bg-white hover:border-[#CBD5E1] text-sm text-[#121C4E] placeholder:text-[#94A3B8] transition-colors"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="contact-message"
                        className="block text-sm font-semibold text-[#121C4E] mb-1.5"
                      >
                        Mensaje <span className="text-[#D2006E]">*</span>
                      </label>
                      <textarea
                        id="contact-message"
                        rows={4}
                        value={form.message}
                        onChange={(e) => handleFieldChange('message', e.target.value)}
                        onBlur={() => handleBlur('message')}
                        placeholder="Cuéntanos sobre tu equipo y qué objetivo buscas en la próxima retrospectiva..."
                        aria-invalid={Boolean(touched.message && errors.message)}
                        className={`w-full px-3.5 py-2.5 rounded-lg border text-sm text-[#121C4E] placeholder:text-[#94A3B8] transition-colors resize-y ${
                          touched.message && errors.message
                            ? 'border-[#DC2626] bg-[#FEF2F2]/40'
                            : 'border-[#E2E6F0] bg-white hover:border-[#CBD5E1]'
                        }`}
                      />
                      {touched.message && errors.message && (
                        <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#DC2626]">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                          <span>{errors.message}</span>
                        </p>
                      )}
                    </div>

                    <div className="pt-1 flex items-center justify-end">
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#D2006E] hover:bg-[#B0005B] disabled:opacity-60 text-white font-display text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
                      >
                        {isSubmitting ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            Enviando mensaje...
                          </>
                        ) : (
                          <>
                            <Send className="w-4 h-4" />
                            Enviar mensaje
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Corporate Footer */}
      <footer className="bg-[#121C4E] text-white/80 py-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <p className="font-display text-base font-bold text-white">
              Retrospectiva de los principios de agilidad
            </p>
            <p className="text-xs text-white/65 mt-1">
              Basado en los 12 principios del Manifiesto Ágil · Mejora continua para equipos.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-sm">
            <Link to="/acceso" className="hover:text-white transition-colors whitespace-nowrap">
              Acceso
            </Link>
            <Link
              to="/participante"
              className="hover:text-white transition-colors whitespace-nowrap"
            >
              Panel Participante
            </Link>
            <Link to="/admin" className="hover:text-white transition-colors whitespace-nowrap">
              Panel Facilitador
            </Link>
          </div>
        </div>
      </footer>

      <WhatsAppButton />
    </div>
  );
}
