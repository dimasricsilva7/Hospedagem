"use client";
import { MessageCircle } from "lucide-react";

// Barra fixa no TOPO de todas as páginas do resort: botão "Reservar" que abre o WhatsApp com a MESMA
// mensagem pronta do balão flutuante. Animada e chamativa (verde WhatsApp) para puxar conversa/reserva.
// Altura fixa h-11 (44px) — a página de reserva compensa com top-11 no header.
export function WhatsAppTopBar({ href }: { href: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      data-track="whatsapp_topbar"
      onClick={() => { try { window.fbq?.("track", "Contact", { content_name: "whatsapp_topbar" }); } catch {} }}
      aria-label="Reservar pelo WhatsApp"
      className="group sticky top-0 z-[60] flex h-11 w-full items-center justify-center gap-2 overflow-hidden bg-gradient-to-r from-[#128C4B] via-[#25D366] to-[#128C4B] px-3 text-white shadow-md"
    >
      {/* brilho animado atravessando a barra */}
      <span className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 -skew-x-12 bg-white/25 blur-md animate-[tb_shine_3.2s_linear_infinite]" />
      <MessageCircle className="size-4 shrink-0 animate-bounce" />
      <span className="truncate text-[13px] font-semibold sm:text-sm">
        Fale agora e garanta sua reserva com desconto
      </span>
      <span className="ml-1 inline-flex shrink-0 items-center rounded-full bg-white px-3 py-1 text-[12px] font-extrabold text-[#0b6b39] shadow transition group-hover:scale-105 sm:text-sm">
        RESERVAR
      </span>
      <style>{`@keyframes tb_shine{0%{left:-33%}60%,100%{left:120%}}`}</style>
    </a>
  );
}
