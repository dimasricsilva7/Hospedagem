// Documento de hospedagem (voucher) — layout profissional e TEMATIZÁVEL. Serve PRÉ-RESERVA, VOUCHER VALIDADO
// e o gerador manual (/gerador-pdf). `confirmed` troca selos/textos; `theme` troca cores, fundos e desenhos.
import { centsToBRL, maskCpf } from "@/app/lib/reservation";
import { formatIsoDate } from "@/app/lib/format";
import { normalizeReservation } from "@/app/lib/content";
import { AuthSeal, PrintSeal } from "./AuthSeal";

type RawReservation = {
  code: string; guestName: string; guestCpf?: string | null; guestPhone?: string | null; guestEmail?: string | null;
  adults: number; children: number; checkIn: string; checkInTime: string; checkOut: string; checkOutTime: string;
  rooms: number; nights: number; totalPromoCents: number; discountPercent: number; pricePromoCents: number; priceOriginalCents: number;
  roomName: string; paymentMethod?: string | null;
  hotel?: { name: string; logoUrl: string | null; city: string | null; whatsapp: string | null } | null;
  campaign?: { name: string; reservationConfig: unknown } | null;
  room?: { mainImage: string | null; description: string | null; beds: string | null; maxAdults: number; maxChildren: number } | null;
};

/** Monta os dados do voucher a partir da reserva (com hotel/campaign/room incluídos). */
export function buildVoucherData(r: RawReservation): VoucherData {
  const cap = r.room ? `até ${r.room.maxAdults} adulto(s)${r.room.maxChildren ? ` e ${r.room.maxChildren} criança(s)` : ""}` : null;
  return {
    code: r.code, hotelName: r.hotel?.name ?? "", hotelLogoUrl: r.hotel?.logoUrl, hotelCity: r.hotel?.city, hotelWhatsapp: r.hotel?.whatsapp,
    guestName: r.guestName, guestCpf: r.guestCpf, guestPhone: r.guestPhone, guestEmail: r.guestEmail,
    adults: r.adults, children: r.children, checkIn: r.checkIn, checkInTime: r.checkInTime, checkOut: r.checkOut, checkOutTime: r.checkOutTime,
    rooms: r.rooms, nights: r.nights, totalPromoCents: r.totalPromoCents, discountPercent: r.discountPercent,
    pricePromoCents: r.pricePromoCents, priceOriginalCents: r.priceOriginalCents,
    roomName: r.roomName, roomImage: r.room?.mainImage, roomArea: r.room?.beds, roomCapacity: cap, roomDescription: r.room?.description,
    paymentMethod: r.paymentMethod,
    campaignName: r.campaign?.name, rules: r.campaign ? normalizeReservation(r.campaign.reservationConfig).rules : "",
  };
}

export type VoucherData = {
  code: string;
  hotelName: string;
  hotelLogoUrl?: string | null;
  hotelCity?: string | null;
  hotelWhatsapp?: string | null;
  // Dados do resort (opcionais; usados no gerador manual)
  hotelCnpj?: string | null;
  hotelEmail?: string | null;
  hotelPhone?: string | null;
  hotelAddress?: string | null;
  hotelLocation?: string | null;
  guestName: string;
  guestCpf?: string | null;
  guestPhone?: string | null;
  guestEmail?: string | null;
  guestsList?: string | null; // nomes dos demais hóspedes (acompanhantes), um por linha
  adults: number;
  children: number;
  checkIn: string;
  checkInTime: string;
  checkOut: string;
  checkOutTime: string;
  rooms: number;
  nights: number;
  totalPromoCents: number;
  discountPercent: number;
  pricePromoCents: number;
  priceOriginalCents: number;
  roomName: string;
  roomImage?: string | null;
  roomArea?: string | null;
  roomCapacity?: string | null;
  roomDescription?: string | null;
  mealPlan?: string | null;
  paymentMethod?: string | null;
  // Parcelamento (opcional; usado quando paymentMethod = cartão)
  paymentInstallments?: number | null;
  paymentMonthlyCents?: number | null;
  campaignName?: string | null;
  rules?: string | null;
};

// ── Tema do documento ─────────────────────────────────────────────────────────
export type VoucherTheme = {
  headerFrom: string;   // início do degradê do cabeçalho (ou cor sólida)
  headerTo: string;     // fim do degradê
  accent: string;       // barra dourada / detalhes
  accentSoft: string;   // tom claro do accent (rótulo "Nº da reserva", círculos)
  accentInk: string;    // accent escuro (rótulo do plano de alimentação)
  ink: string;          // títulos / texto escuro
  paper: string;        // fundo do documento
  mealBg: string;       // fundo da caixa do plano de alimentação
  headerStyle: "gradient" | "solid" | "pattern"; // fundo do cabeçalho
  shapes: boolean;      // desenhos (círculos decorativos no cabeçalho)
};

export const VOUCHER_THEMES: Record<string, VoucherTheme> = {
  "Verde Nannai": { headerFrom: "#0f3a33", headerTo: "#1c4d44", accent: "#a58a64", accentSoft: "#d9c6a4", accentInk: "#8a7350", ink: "#15362f", paper: "#fcfaf5", mealBg: "#f4efe4", headerStyle: "gradient", shapes: true },
  "Azul Oceano":  { headerFrom: "#0b2f45", headerTo: "#164e63", accent: "#c0a062", accentSoft: "#e4d4a8", accentInk: "#8a7236", ink: "#123040", paper: "#f8fafc", mealBg: "#eef4f7", headerStyle: "gradient", shapes: true },
  "Grafite Luxo": { headerFrom: "#1a1a1a", headerTo: "#333333", accent: "#c9a84c", accentSoft: "#e7d79a", accentInk: "#9a7f2e", ink: "#1f1f1f", paper: "#fbfaf7", mealBg: "#f3f0e7", headerStyle: "solid", shapes: false },
  "Bordô Clássico": { headerFrom: "#4a1420", headerTo: "#6d1f30", accent: "#c0995a", accentSoft: "#e4caa0", accentInk: "#8a6a32", ink: "#3a1119", paper: "#fdfbf8", mealBg: "#f6efe6", headerStyle: "pattern", shapes: true },
};
export const DEFAULT_THEME = VOUCHER_THEMES["Verde Nannai"];

function weekday(iso: string) {
  const d = new Date(`${iso}T12:00:00`);
  if (!Number.isFinite(d.getTime())) return "";
  return new Intl.DateTimeFormat("pt-BR", { weekday: "long" }).format(d);
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-wide" style={{ color: "var(--v-ink)" }}>
      <span className="h-4 w-1 rounded-full" style={{ backgroundColor: "var(--v-accent)" }} />
      {children}
    </h2>
  );
}

function Cell({ label, big, sub }: { label: string; big: string; sub?: string }) {
  return (
    <div className="px-4 py-3">
      <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">{label}</p>
      <p className="mt-0.5 text-lg font-bold leading-tight" style={{ color: "var(--v-ink)" }}>{big}</p>
      {sub && <p className="text-[11px] capitalize text-slate-500">{sub}</p>}
    </div>
  );
}

function Field({ label, value }: { label: string; value?: string | null }) {
  return (
    <div>
      <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">{label}</p>
      <p className="mt-0.5 text-sm font-medium text-slate-800">{value || "—"}</p>
    </div>
  );
}

function headerBackground(t: VoucherTheme): React.CSSProperties {
  if (t.headerStyle === "solid") return { backgroundColor: t.headerFrom };
  const grad = `linear-gradient(90deg, ${t.headerFrom}, ${t.headerTo})`;
  if (t.headerStyle === "pattern") {
    const dots = `radial-gradient(${t.accentSoft}33 1px, transparent 1.4px)`;
    return { backgroundImage: `${dots}, ${grad}`, backgroundSize: "14px 14px, cover" };
  }
  return { backgroundImage: grad };
}

function paymentLine(r: VoucherData): string {
  const pay = r.paymentMethod || "PIX";
  if (/cart/i.test(pay) && r.paymentInstallments && r.paymentInstallments > 0) {
    return `${pay} em ${r.paymentInstallments}x${r.paymentMonthlyCents ? ` de ${centsToBRL(r.paymentMonthlyCents)}` : ""}`;
  }
  return pay;
}

export function VoucherDoc({ r, confirmed, consultUrl, qr, theme = DEFAULT_THEME }: { r: VoucherData; confirmed: boolean; consultUrl: string; qr: string; theme?: VoucherTheme }) {
  const capacity = r.roomCapacity || `até ${r.adults + r.children} hóspedes`;
  const meal = r.mealPlan || "Regime ALL INCLUSIVE: todas as refeições (café da manhã, almoço e jantar), bebidas, drinks e serviços de gastronomia inclusos na reserva.";
  const pay = paymentLine(r);
  const hasResort = Boolean(r.hotelCnpj || r.hotelAddress || r.hotelEmail || r.hotelPhone || r.hotelLocation);
  const vars = {
    ["--v-ink" as string]: theme.ink,
    ["--v-accent" as string]: theme.accent,
    ["--v-accent-soft" as string]: theme.accentSoft,
    ["--v-accent-ink" as string]: theme.accentInk,
    ["--v-meal-bg" as string]: theme.mealBg,
  } as React.CSSProperties;

  return (
    <article style={{ ...vars, backgroundColor: theme.paper, printColorAdjust: "exact", WebkitPrintColorAdjust: "exact" }} className="mx-auto max-w-5xl overflow-hidden rounded-2xl border border-slate-200 shadow-sm print:max-w-full print:rounded-none print:border-0 print:text-[11px] print:shadow-none">
      {/* Cabeçalho */}
      <header className="relative overflow-hidden px-6 py-5 sm:px-8" style={headerBackground(theme)}>
        {theme.shapes && (
          <>
            <span className="pointer-events-none absolute -right-10 -top-16 size-48 rounded-full border-[6px]" style={{ borderColor: `${theme.accent}40` }} />
            <span className="pointer-events-none absolute -right-2 -top-8 size-40 rounded-full border-[3px]" style={{ borderColor: `${theme.accent}33` }} />
          </>
        )}
        <div className="relative flex items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            {r.hotelLogoUrl ? (
              <span className="flex h-16 items-center justify-center rounded-lg bg-white px-4 py-2 shadow-md">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={r.hotelLogoUrl} alt={r.hotelName} className="h-9 w-auto object-contain sm:h-10" />
              </span>
            ) : null}
            <div className="hidden sm:block">
              <p className="text-sm font-bold uppercase tracking-wide text-white">Documento de hospedagem</p>
              <p className="text-xs text-white/70">{r.hotelName}{r.hotelCity ? ` · ${r.hotelCity}` : ""}</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-[10px] font-semibold uppercase tracking-wide" style={{ color: theme.accentSoft }}>Nº da reserva</p>
            <p className="font-mono text-xl font-extrabold text-white sm:text-2xl">{r.code}</p>
          </div>
        </div>
      </header>

      <div className="px-6 py-6 sm:px-8">
        {/* Título + status + QR */}
        <div className="flex flex-wrap items-start justify-between gap-5">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="font-display text-2xl font-bold" style={{ color: "var(--v-ink)" }}>{confirmed ? "Reserva confirmada" : "Pré-reserva"}</h1>
              <span className={`rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wide ${confirmed ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"}`}>
                {confirmed ? "Pagamento registrado" : "Aguardando pagamento"}
              </span>
            </div>
            <p className="mt-2 max-w-md text-sm text-slate-500">
              {confirmed
                ? "Documento da hospedagem confirmada, vinculado ao número da reserva acima. Apresente este comprovante no check-in."
                : "Sua solicitação foi registrada. A hospedagem só é confirmada após a identificação do pagamento e a validação da disponibilidade."}
            </p>
          </div>
          {qr ? (
            <div className="flex flex-col items-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={qr} alt="QR da reserva" className="size-24 rounded-lg border border-slate-200 bg-white p-1" />
              <p className="mt-1 max-w-[8rem] text-center text-[9px] uppercase tracking-wide text-slate-400">{confirmed ? "QR de verificação" : "QR de acompanhamento"}</p>
              {consultUrl ? <p className="mt-0.5 hidden max-w-[8rem] break-all text-center text-[8px] text-slate-300 print:block">{consultUrl}</p> : null}
            </div>
          ) : null}
        </div>

        {/* Resumo da hospedagem */}
        <section className="mt-6 rounded-xl border border-slate-200 bg-white p-4">
          <SectionTitle>Resumo da hospedagem</SectionTitle>
          <div className="grid grid-cols-2 divide-x divide-y divide-slate-100 sm:grid-cols-5 sm:divide-y-0">
            <Cell label="Check-in" big={formatIsoDate(r.checkIn)} sub={`${weekday(r.checkIn)} · ${r.checkInTime}`} />
            <Cell label="Check-out" big={formatIsoDate(r.checkOut)} sub={`${weekday(r.checkOut)} · ${r.checkOutTime}`} />
            <Cell label="Diárias" big={String(r.nights)} />
            <Cell label="Quartos" big={String(r.rooms)} />
            <Cell label="Hóspedes" big={String(r.adults + r.children)} sub={`${r.adults} adulto(s)${r.children ? ` · ${r.children} criança(s)` : ""}`} />
          </div>
        </section>

        {/* Hóspede principal + Valores lado a lado */}
        <div className="mt-5 grid gap-5 sm:grid-cols-2 print:mt-3">
          <section className="rounded-xl border border-slate-200 bg-white p-4">
            <SectionTitle>Hóspede principal</SectionTitle>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Nome completo" value={r.guestName} />
              <Field label="CPF" value={maskCpf(r.guestCpf) || "Não informado"} />
              <Field label="E-mail" value={r.guestEmail} />
              <Field label="Telefone" value={r.guestPhone} />
            </div>
            {r.guestsList?.trim() ? (
              <div className="mt-4">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Demais hóspedes</p>
                <p className="mt-0.5 whitespace-pre-line text-sm font-medium text-slate-800">{r.guestsList.trim()}</p>
              </div>
            ) : null}
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-4">
            <SectionTitle>Valores e pagamento</SectionTitle>
            <div className="rounded-lg border border-slate-200 p-4 text-sm">
              <div className="flex justify-between py-1"><span className="text-slate-500">Valor da hospedagem</span><span className="font-semibold tabular-nums">{centsToBRL(r.totalPromoCents)}</span></div>
              <div className="flex justify-between py-1"><span className="text-slate-500">Valor pago</span><span className="font-semibold tabular-nums">{confirmed ? centsToBRL(r.totalPromoCents) : "R$ 0,00"}</span></div>
              <div className="flex justify-between border-t border-slate-100 py-1 pt-2"><span className="text-slate-500">Saldo restante</span><span className="font-semibold tabular-nums">{confirmed ? "R$ 0,00" : "A definir"}</span></div>
            </div>
            <div className={`mt-3 rounded-lg p-3 text-sm ${confirmed ? "bg-green-50" : "bg-amber-50"}`}>
              <p className={`font-bold ${confirmed ? "text-green-700" : "text-amber-700"}`}>{confirmed ? "Pago integralmente" : "Aguardando pagamento"}</p>
              <p className="mt-0.5 text-slate-600">Forma de pagamento: <strong>{pay}</strong>{r.discountPercent ? ` · desconto ${r.discountPercent}%` : ""}</p>
            </div>
          </section>
        </div>

        {/* Acomodação + plano de alimentação */}
        <section className="mt-5 rounded-xl border border-slate-200 bg-white p-4 print:mt-3">
          <SectionTitle>Acomodação e plano de alimentação</SectionTitle>
          <div className="grid gap-4 sm:grid-cols-[1.4fr_1fr]">
            <div className="flex gap-4">
              {r.roomImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={r.roomImage} alt={r.roomName} className="h-28 w-36 flex-none rounded-lg object-cover ring-1 ring-black/5" />
              ) : (
                <div className="flex h-28 w-36 flex-none items-center justify-center rounded-lg bg-slate-100 text-xs text-slate-400">Sem imagem</div>
              )}
              <div className="min-w-0">
                <p className="font-display text-lg font-bold" style={{ color: "var(--v-ink)" }}>{r.roomName}</p>
                <p className="text-xs text-slate-500">{[r.roomArea && `Área: ${r.roomArea}`, `Capacidade: ${capacity}`].filter(Boolean).join(" · ")}</p>
                {r.roomDescription && <p className="mt-1 line-clamp-3 text-xs text-slate-500">{r.roomDescription}</p>}
              </div>
            </div>
            <div className="rounded-lg p-4" style={{ backgroundColor: "var(--v-meal-bg)" }}>
              <p className="text-[10px] font-semibold uppercase tracking-wide" style={{ color: "var(--v-accent-ink)" }}>Plano de alimentação</p>
              <p className="mt-1 text-sm text-slate-700">{meal}</p>
            </div>
          </div>
        </section>

        {/* Informações + selo */}
        <section className="mt-5 flex flex-col gap-5 rounded-xl border border-slate-200 bg-white p-4 print:mt-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 flex-1">
            <SectionTitle>Informações importantes</SectionTitle>
            <ul className="space-y-1 text-xs text-slate-500">
              <li>• {confirmed ? "Pagamento confirmado — reserva garantida para as datas acima." : "A pré-reserva não garante a hospedagem até a confirmação do pagamento."}</li>
              <li>• Confirmação, validação e pagamento são feitos diretamente com o resort{r.hotelWhatsapp ? ` pelo WhatsApp (${r.hotelWhatsapp})` : ""}.</li>
              <li>• Horários, inclusões, alterações e cancelamento seguem as condições da tarifa contratada.</li>
              {r.rules ? <li className="whitespace-pre-line">• {r.rules}</li> : null}
            </ul>
          </div>
          {confirmed && (
            <div className="flex flex-col items-center gap-2">
              <div className="print:hidden"><AuthSeal code={r.code} /></div>
              <div className="hidden print:block"><PrintSeal code={r.code} date={formatIsoDate(r.checkIn)} /></div>
              <p className="text-[9px] uppercase tracking-wide text-slate-400">Autenticidade · {r.code}</p>
            </div>
          )}
        </section>

        {/* Dados do resort (quando informados) */}
        {hasResort && (
          <section className="mt-5 rounded-xl border border-slate-200 bg-white p-4 print:mt-3">
            <SectionTitle>Dados do resort</SectionTitle>
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Razão social / nome" value={r.hotelName} />
              <Field label="CNPJ" value={r.hotelCnpj} />
              <Field label="Localização" value={r.hotelLocation} />
              <Field label="Endereço" value={r.hotelAddress} />
              <Field label="E-mail" value={r.hotelEmail} />
              <Field label="Telefone" value={r.hotelPhone || r.hotelWhatsapp} />
            </div>
          </section>
        )}
      </div>

      {/* Rodapé */}
      <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-white px-6 py-3 text-[11px] text-slate-400 sm:px-8">
        <span className="font-semibold text-slate-500">{r.hotelName}{r.hotelCity ? ` · ${r.hotelCity}` : ""}</span>
        <span>Referência: <span className="font-mono">{r.code}</span>{r.campaignName ? ` · ${r.campaignName}` : ""}</span>
      </footer>
    </article>
  );
}
