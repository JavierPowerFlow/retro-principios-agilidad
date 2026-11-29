import { MessageCircle } from 'lucide-react';

const WHATSAPP_PHONE = '593984613620';
const WHATSAPP_MESSAGE = encodeURIComponent(
  'Hola, quiero información sobre cómo facilitar una Retrospectiva de los 12 Principios de Agilidad con mi equipo.'
);
const WHATSAPP_URL = `https://wa.me/${WHATSAPP_PHONE}?text=${WHATSAPP_MESSAGE}`;

export function WhatsAppButton() {
  return (
    <a
      href={WHATSAPP_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Contactar por WhatsApp"
      className="fixed bottom-5 right-5 z-40 group inline-flex items-center gap-2.5 h-12 px-4 rounded-full bg-[#1C8A4B] hover:bg-[#15733D] text-white shadow-lg shadow-[#121C4E]/15 transition-all duration-200 hover:-translate-y-0.5 whitespace-nowrap"
    >
      <MessageCircle className="w-5 h-5 shrink-0" />
      <span className="text-sm font-semibold hidden sm:inline">WhatsApp</span>
    </a>
  );
}
