import { Link } from 'react-router-dom';

interface FooterProps {
  variant?: 'dark' | 'light';
}

export function Footer({ variant = 'light' }: FooterProps) {
  if (variant === 'dark') {
    return (
      <footer className="bg-[#121C4E] text-white/80 py-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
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

          <div className="pt-5 border-t border-white/15">
            <p className="text-xs text-white/65 leading-relaxed">
              Derechos de autor: PowerFlow © 2026 por Javier Domínguez bajo{' '}
              <a
                href="https://creativecommons.org/licenses/by-nc-sa/4.0/deed.es"
                target="_blank"
                rel="license noopener noreferrer"
                className="text-white/90 underline underline-offset-2 hover:text-white transition-colors"
              >
                CC BY-NC-SA 4.0
              </a>
            </p>
          </div>
        </div>
      </footer>
    );
  }

  return (
    <footer className="border-t border-[#E2E6F0] bg-white/80 py-5">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#525F7F]">
        <p>
          Derechos de autor: PowerFlow © 2026 por Javier Domínguez bajo{' '}
          <a
            href="https://creativecommons.org/licenses/by-nc-sa/4.0/deed.es"
            target="_blank"
            rel="license noopener noreferrer"
            className="font-medium text-[#121C4E] underline underline-offset-2 hover:text-[#D2006E] transition-colors"
          >
            CC BY-NC-SA 4.0
          </a>
        </p>
        <span className="text-[#64748B]">Retrospectiva de los principios de agilidad</span>
      </div>
    </footer>
  );
}
