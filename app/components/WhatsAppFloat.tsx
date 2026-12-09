"use client";
import Image from "next/image";
import { useEffect, useState } from "react";

// Balão flutuante (mascote) que acompanha a página e leva ao WhatsApp do resort com a mensagem pré-preenchida —
// atalho de contato SEM passar pelo funil de reserva. Após 7s some APENAS o texto; o mascote permanece clicável
// para o cliente chamar a qualquer momento. href já vem montado.
export function WhatsAppFloat({ href }: { href: string }) {
  const [showText, setShowText] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setShowText(false), 7000); // esconde só o texto 7s após abrir o site
    return () => clearTimeout(t);
  }, []);
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      data-track="whatsapp_float"
      onClick={() => { try { window.fbq?.("track", "Contact", { content_name: "whatsapp_float" }); } catch {} }}
      aria-label="Tirar dúvidas sobre a reserva pelo WhatsApp"
      className="group fixed bottom-20 right-3 z-50 flex items-end gap-2 sm:bottom-6 sm:right-6"
    >
      <span className={`mb-5 block max-w-[150px] rounded-2xl bg-white/95 px-2.5 py-1.5 text-[11px] font-semibold leading-snug text-slate-800 shadow-lg ring-1 ring-black/5 backdrop-blur transition-opacity duration-500 sm:mb-8 sm:max-w-[160px] sm:px-3 sm:py-2 sm:text-xs ${showText ? "opacity-100" : "pointer-events-none opacity-0"}`}>
        Dúvidas? Fale com a gente no WhatsApp
      </span>
      <span className="floaty relative block drop-shadow-[0_8px_18px_rgba(0,0,0,.28)]">
        <Image src="/assets/mascote-whatsapp.png" alt="" width={200} height={228} className="h-16 w-auto transition-transform duration-300 group-hover:scale-105 sm:h-28" priority={false} />
      </span>
    </a>
  );
}
