"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

// Tracking first-party anônimo: registra pageview (caminho, origem, utm) e cliques em CTAs
// (elementos com data-track e links de WhatsApp) para o painel Admin › Tracking, por resort.
function send(payload: Record<string, unknown>) {
  try {
    const body = JSON.stringify(payload);
    if (navigator.sendBeacon) navigator.sendBeacon("/api/track", new Blob([body], { type: "application/json" }));
    else fetch("/api/track", { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true });
  } catch {}
}

export function SiteTracker({ hotel }: { hotel: string }) {
  const pathname = usePathname();
  const lastPath = useRef<string>("");

  // Pageview a cada mudança de rota (origem/utm só fazem sentido na 1ª).
  useEffect(() => {
    if (lastPath.current === pathname) return;
    const first = lastPath.current === "";
    lastPath.current = pathname;
    const q = new URLSearchParams(window.location.search);
    send({
      hotelSlug: hotel,
      type: "pageview",
      name: pathname,
      path: pathname,
      referrer: first ? (document.referrer || undefined) : undefined,
      utmSource: q.get("utm_source") || undefined,
      utmMedium: q.get("utm_medium") || undefined,
      utmCampaign: q.get("utm_campaign") || undefined,
      device: window.matchMedia("(max-width: 640px)").matches ? "mobile" : "desktop",
    });
  }, [hotel, pathname]);

  // Cliques em CTAs marcados (data-track) e em qualquer link de WhatsApp.
  useEffect(() => {
    function onClick(e: MouseEvent) {
      const el = e.target as HTMLElement | null;
      const tagged = el?.closest<HTMLElement>("[data-track]");
      const link = el?.closest<HTMLAnchorElement>("a[href]");
      const name =
        tagged?.dataset.track ||
        (link && /wa\.me|whatsapp|api\.whatsapp/.test(link.href) ? "whatsapp" : null);
      if (!name) return;
      send({ hotelSlug: hotel, type: "click", name, path: window.location.pathname });
    }
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [hotel]);

  return null;
}
