import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useSession } from '../context/SessionContext';

export function Navbar() {
  const location = useLocation();
  const { isCurrentUserFacilitator, currentParticipant } = useSession();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isLanding = location.pathname === '/';

  const primaryAction = (() => {
    if (location.pathname === '/admin') {
      return { to: '/', label: 'Volver al inicio' };
    }
    if (location.pathname === '/participante') {
      return { to: '/', label: 'Volver al inicio' };
    }
    if (isCurrentUserFacilitator) {
      return { to: '/admin', label: 'Ir al panel facilitador' };
    }
    if (currentParticipant) {
      return { to: '/participante', label: 'Continuar sesión' };
    }
    return { to: '/acceso', label: 'Ingresar a la sesión' };
  })();

  const navLinks = isLanding
    ? [
        { href: '#inicio', label: 'Inicio', isAnchor: true },
        { href: '#dinamica', label: 'Cómo funciona', isAnchor: true },
        { href: '#principios', label: '12 Principios', isAnchor: true },
        { href: '#contacto', label: 'Contacto', isAnchor: true },
      ]
    : [
        { href: '/', label: 'Inicio', isAnchor: false },
        { href: '/acceso', label: 'Acceso', isAnchor: false },
        { href: '/participante', label: 'Participante', isAnchor: false },
        { href: '/admin', label: 'Facilitador', isAnchor: false },
      ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E2E6F0]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <Link
          to="/"
          className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 group"
          onClick={() => setMobileMenuOpen(false)}
        >
          <svg
            width="26"
            height="26"
            viewBox="0 0 28 28"
            fill="none"
            aria-hidden="true"
            className="shrink-0 transition-transform duration-200 group-hover:scale-105"
          >
            <circle cx="14" cy="14" r="10.5" stroke="#D2006E" strokeWidth="4.2" />
            <path
              d="M14 3.5A10.5 10.5 0 0 1 24.5 14"
              stroke="#121C4E"
              strokeWidth="4.2"
              strokeLinecap="round"
            />
          </svg>
          <span className="font-display text-base sm:text-lg font-bold tracking-tight text-[#121C4E] whitespace-nowrap">
            Retrospectiva Ágil
          </span>
        </Link>

        {/* Zone 2: Clean Single-Line Navigation Links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#525F7F]">
          {navLinks.map((item) =>
            item.isAnchor ? (
              <a
                key={item.href}
                href={item.href}
                className="relative py-1 hover:text-[#121C4E] transition-colors whitespace-nowrap shrink-0 after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[2px] after:w-0 after:bg-[#D2006E] after:transition-all hover:after:w-full"
              >
                {item.label}
              </a>
            ) : (
              <Link
                key={item.href}
                to={item.href}
                className={`relative py-1 transition-colors whitespace-nowrap shrink-0 after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[2px] after:bg-[#D2006E] after:transition-all ${
                  location.pathname === item.href
                    ? 'text-[#121C4E] font-semibold after:w-full'
                    : 'hover:text-[#121C4E] after:w-0 hover:after:w-full'
                }`}
              >
                {item.label}
              </Link>
            )
          )}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          <Link
            to={primaryAction.to}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 text-sm font-semibold text-white bg-[#D2006E] hover:bg-[#B0005B] rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            {primaryAction.label}
          </Link>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-[#121C4E] hover:bg-[#F6F7FA] transition-colors"
            aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#E2E6F0] bg-white px-4 py-4 space-y-2">
          {navLinks.map((item) =>
            item.isAnchor ? (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2.5 text-sm font-medium text-[#121C4E] hover:bg-[#F6F7FA] rounded-lg transition-colors"
              >
                {item.label}
              </a>
            ) : (
              <Link
                key={item.href}
                to={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`block px-3 py-2.5 text-sm font-medium rounded-lg transition-colors ${
                  location.pathname === item.href
                    ? 'bg-[#FDF2F8] text-[#D2006E] font-semibold'
                    : 'text-[#121C4E] hover:bg-[#F6F7FA]'
                }`}
              >
                {item.label}
              </Link>
            )
          )}
          <div className="pt-2 border-t border-[#E2E6F0]">
            <Link
              to={primaryAction.to}
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-center w-full px-5 py-2.5 text-sm font-semibold text-white bg-[#D2006E] hover:bg-[#B0005B] rounded-lg transition-colors"
            >
              {primaryAction.label}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
