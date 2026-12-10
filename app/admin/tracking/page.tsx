import Link from "next/link";
import { requireAdmin } from "@/app/server/auth";
import { db } from "@/app/lib/db";
import { listTrackStats } from "@/app/server/track";
import AutoRefresh from "./AutoRefresh";

export const dynamic = "force-dynamic";

const PERIODS = [
  { days: 1, label: "Hoje" },
  { days: 3, label: "3 dias" },
  { days: 7, label: "7 dias" },
  { days: 10, label: "10 dias" },
  { days: 30, label: "30 dias" },
];
const VALID_DAYS = PERIODS.map((p) => p.days);

type SP = { resort?: string; days?: string };

const chip = "rounded-full border px-3 py-1.5 text-sm font-medium transition";
const CLICK_LABEL: Record<string, string> = {
  whatsapp: "WhatsApp (geral)",
  whatsapp_float: "Balão flutuante WhatsApp",
  reserva_buscar: "Buscar acomodações",
  reserva_continuar: "Continuar reserva",
  reserva_enviar: "Enviar reserva (final)",
};

function List({ title, rows, empty }: { title: string; rows: { label: string; value: number }[]; empty: string }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5">
      <h2 className="mb-4 font-semibold">{title}</h2>
      {rows.length === 0 ? (
        <p className="text-sm text-slate-500">{empty}</p>
      ) : (
        <ul className="space-y-2">
          {rows.map((r, i) => (
            <li key={i} className="flex items-center justify-between gap-3 text-sm">
              <span className="min-w-0 truncate" title={r.label}>{r.label}</span>
              <span className="shrink-0 font-semibold tabular-nums">{r.value}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default async function TrackingPage({ searchParams }: { searchParams: Promise<SP> }) {
  await requireAdmin();
  const sp = await searchParams;
  const days = VALID_DAYS.includes(Number(sp.days)) ? Number(sp.days) : 7;
  const resort = sp.resort || "";

  const [hotels, stats] = await Promise.all([
    db.hotel.findMany({ orderBy: { name: "asc" }, select: { id: true, slug: true, name: true } }),
    listTrackStats(resort || null, days),
  ]);
  const hotelName = new Map(hotels.map((h) => [h.slug, h.name]));
  const idToSlug = new Map(hotels.map((h) => [h.id, h.slug]));

  // Pageviews/cliques/leads por resort (só faz sentido na visão geral).
  const perResort = new Map<string, { pv: number; cl: number; ld: number }>();
  const bump = (slug: string) => {
    const cur = perResort.get(slug) ?? { pv: 0, cl: 0, ld: 0 };
    perResort.set(slug, cur);
    return cur;
  };
  for (const r of stats.byResort) {
    const cur = bump(r.hotelSlug);
    if (r.type === "pageview") cur.pv += r._count._all;
    else cur.cl += r._count._all;
  }
  for (const l of stats.leadsByHotel) {
    const slug = idToSlug.get(l.hotelId);
    if (slug) bump(slug).ld += l._count._all;
  }

  const link = (next: Partial<SP>) => {
    const q = new URLSearchParams();
    const d = next.days ?? String(days);
    const r = next.resort ?? resort;
    if (d !== "7") q.set("days", d);
    if (r) q.set("resort", r);
    const s = q.toString();
    return `/admin/tracking${s ? `?${s}` : ""}`;
  };

  return (
    <div className="space-y-8">
      <AutoRefresh seconds={10} />
      <div>
        <h1 className="font-display text-2xl font-bold">Tracking</h1>
        <p className="mt-1 text-sm text-slate-500">Navegação anônima dos visitantes: de onde vieram, o que acessaram, onde clicaram e leads — por resort. Atualiza a cada 10s.</p>
      </div>

      {/* Filtro por resort (tag) */}
      <div className="flex flex-wrap gap-2">
        <Link href={link({ resort: "" })} className={`${chip} ${!resort ? "border-slate-900 bg-slate-900 text-white" : "border-slate-300 text-slate-600 hover:bg-slate-100"}`}>Todos os resorts</Link>
        {hotels.map((h) => (
          <Link key={h.slug} href={link({ resort: h.slug })} className={`${chip} ${resort === h.slug ? "border-slate-900 bg-slate-900 text-white" : "border-slate-300 text-slate-600 hover:bg-slate-100"}`}>{h.name}</Link>
        ))}
      </div>

      {/* Período */}
      <div className="flex flex-wrap gap-2">
        {PERIODS.map((p) => (
          <Link key={p.days} href={link({ days: String(p.days) })} className={`${chip} ${days === p.days ? "border-slate-900 bg-slate-900 text-white" : "border-slate-300 text-slate-600 hover:bg-slate-100"}`}>{p.label}</Link>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Páginas vistas</p>
          <p className="mt-1 text-3xl font-bold tabular-nums">{stats.pageviews}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Cliques (CTAs)</p>
          <p className="mt-1 text-3xl font-bold tabular-nums">{stats.clicks}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Leads (reservas)</p>
          <p className="mt-1 text-3xl font-bold tabular-nums">{stats.leads}</p>
        </div>
      </div>

      {!resort && (
        <List
          title="Por resort (páginas vistas · cliques · leads)"
          empty="Sem dados ainda."
          rows={[...perResort.entries()]
            .sort((a, b) => b[1].pv - a[1].pv)
            .map(([slug, v]) => ({ label: `${hotelName.get(slug) ?? slug} — ${v.cl} cliques · ${v.ld} leads`, value: v.pv }))}
        />
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <List
          title="Páginas mais acessadas"
          empty="Sem pageviews no período."
          rows={stats.pages.map((p) => ({ label: p.name, value: p._count._all }))}
        />
        <List
          title="Onde o cliente clica"
          empty="Sem cliques no período."
          rows={stats.clickNames.map((c) => ({ label: CLICK_LABEL[c.name] ?? c.name, value: c._count._all }))}
        />
        <List
          title="De onde vieram (origem)"
          empty="Sem referência registrada (acessos diretos)."
          rows={stats.referrers.map((r) => ({ label: r.referrer ?? "—", value: r._count._all }))}
        />
        <List
          title="Campanhas (utm_source)"
          empty="Sem utm_source nos links."
          rows={stats.utm.map((u) => ({ label: u.utmSource ?? "—", value: u._count._all }))}
        />
      </div>
    </div>
  );
}
