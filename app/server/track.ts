import "server-only";
import { db } from "@/app/lib/db";

export type TrackStats = Awaited<ReturnType<typeof listTrackStats>>;

// Agrega os eventos de navegação first-party para o painel. slug=null → todos os resorts.
export async function listTrackStats(slug: string | null, days: number) {
  // Janela por dia de calendário no horário de Brasília (UTC-3, sem horário de verão).
  // days=1 → só hoje (desde a meia-noite); days=N → hoje + (N-1) dias anteriores.
  const BRT = 3 * 3600_000;
  const todayStart = Math.floor((Date.now() - BRT) / 86400_000) * 86400_000 + BRT;
  const since = new Date(todayStart - (days - 1) * 86400_000);
  const where = {
    createdAt: { gte: since },
    ...(slug ? { hotelSlug: slug } : {}),
  };
  // Lead = reserva enviada (ReservationRequest). Filtra por slug via relação hotel.
  const resWhere = { createdAt: { gte: since }, ...(slug ? { hotel: { slug } } : {}) };
  const top = (by: "name" | "referrer" | "utmSource", extra: object) =>
    db.trackEvent.groupBy({
      by: [by],
      where: { ...where, ...extra },
      _count: { _all: true },
      orderBy: { _count: { [by]: "desc" } },
      take: 12,
    });

  const [pageviews, clicks, leads, byResort, leadsByHotel, pages, clickNames, referrers, utm] = await Promise.all([
    db.trackEvent.count({ where: { ...where, type: "pageview" } }),
    db.trackEvent.count({ where: { ...where, type: "click" } }),
    db.reservationRequest.count({ where: resWhere }),
    db.trackEvent.groupBy({ by: ["hotelSlug", "type"], where, _count: { _all: true } }),
    db.reservationRequest.groupBy({ by: ["hotelId"], where: resWhere, _count: { _all: true } }),
    top("name", { type: "pageview" }),
    top("name", { type: "click" }),
    top("referrer", { referrer: { not: null } }),
    top("utmSource", { utmSource: { not: null } }),
  ]);

  return { pageviews, clicks, leads, byResort, leadsByHotel, pages, clickNames, referrers, utm };
}
