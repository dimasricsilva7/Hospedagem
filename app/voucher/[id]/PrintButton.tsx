"use client";
import { useEffect, useState } from "react";
import { Printer } from "lucide-react";

// Navegadores embutidos (WhatsApp/Instagram/Facebook/etc.) ignoram window.print() → o download "não faz nada".
function isInAppBrowser(): boolean {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent || "";
  return /FBAN|FBAV|FB_IAB|Instagram|Line\/|MicroMessenger|Twitter|; wv\)/i.test(ua);
}

// Define o título da aba = nome do arquivo sugerido no "Salvar como PDF" do navegador, e imprime.
export function PrintButton({ filename }: { filename: string }) {
  const [inApp, setInApp] = useState(false);
  useEffect(() => {
    const prev = document.title;
    document.title = filename;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setInApp(isInAppBrowser());
    return () => { document.title = prev; };
  }, [filename]);

  const handle = () => {
    if (inApp || typeof window.print !== "function") {
      alert('Para baixar o PDF, abra esta página no navegador do celular (Chrome ou Safari).\n\nNo WhatsApp/Instagram: toque no menu (⋮ ou ⋯) no canto e escolha "Abrir no navegador".');
      return;
    }
    window.print();
  };

  return (
    <div className="no-print flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={handle}
        className="inline-flex items-center gap-2 rounded-full bg-[color:var(--color-night)] px-6 py-3 text-sm font-semibold text-white shadow-lg transition hover:brightness-110"
      >
        <Printer className="size-4" /> Baixar PDF
      </button>
      {inApp && <span className="max-w-[16rem] text-right text-[11px] text-amber-600">Abra no Chrome/Safari para baixar (o navegador do WhatsApp/Instagram não baixa PDF).</span>}
    </div>
  );
}
