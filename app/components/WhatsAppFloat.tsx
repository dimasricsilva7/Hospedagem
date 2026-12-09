"use client";
import Image from "next/image";
import { useEffect, useState } from "react";

// Balão flutuante (mascote) que acompanha a página e leva ao WhatsApp do resort com a mensagem pré-preenchida —
// atalho de contato SEM passar pelo funil de reserva. Some (fade) após 7s do carregamento. href já vem montado.
export function WhatsAppFloat({ href }: { href: string }) {
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setHidden(true), 7000); // esconde o balão 7s após abrir o site
    return () => clearTimeout(t);
  }, []);
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => { try { window.fbq?.("track", "Lead", { content_name: "whatsapp_float" }); } catch {} }}
      aria-label="Tirar dúvidas sobre a reserva pelo WhatsApp"
      aria-hidden={hidden}
      tabIndex={hidden ? -1 : undefined}
      className={`group fixed bottom-20 right-3 z-50 flex items-end gap-2 transition-opacity duration-500 sm:bottom-6 sm:right-6 ${hidden ? "pointer-events-none opacity-0" : "opacity-100"}`}
    >
      <span className="mb-5 block max-w-[150px] rounded-2xl bg-white/95 px-2.5 py-1.5 text-[11px] font-semibold leading-snug text-slate-800 shadow-lg ring-1 ring-black/5 backdrop-blur sm:mb-8 sm:max-w-[160px] sm:px-3 sm:py-2 sm:text-xs">
        Dúvidas? Fale com a gente no WhatsApp
      </span>
      <span className="floaty relative block drop-shadow-[0_8px_18px_rgba(0,0,0,.28)]">
        <Image src="/assets/mascote-whatsapp.png" alt="" width={200} height={228} className="h-16 w-auto transition-transform duration-300 group-hover:scale-105 sm:h-28" priority={false} />
      </span>
    </a>
  );
}
