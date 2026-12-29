"use client";
import { useEffect, useMemo, useState } from "react";
import { nightsBetween } from "@/app/lib/reservation";
import { PrintButton } from "@/app/voucher/[id]/PrintButton";
import { VoucherDoc, VOUCHER_THEMES, DEFAULT_THEME, type VoucherData, type VoucherTheme } from "@/app/components/VoucherDoc";

export type Prefill = { hotelName: string; hotelCity: string; hotelWhatsapp: string; hotelEmail: string; hotelLogoUrl: string };

const PAYMENTS = ["PIX", "Boleto", "Cartão parcelado"] as const;

// "1.234,56" | "1234.56" | "1234" → centavos
function reaisToCents(raw: string): number {
  const s = (raw || "").trim().replace(/\s|R\$/gi, "");
  if (!s) return 0;
  const norm = s.includes(",") ? s.replace(/\./g, "").replace(",", ".") : s;
  const n = Number(norm);
  return Number.isFinite(n) ? Math.round(n * 100) : 0;
}

function randomCode() {
  return `NANNAI-${Math.floor(100000 + Math.random() * 900000)}`;
}

const inp = "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-slate-900";
const lbl = "mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500";

function Txt({ label, value, onChange, placeholder, type = "text" }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; type?: string }) {
  return (
    <label className="block">
      <span className={lbl}>{label}</span>
      <input type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className={inp} />
    </label>
  );
}

function fileToDataUrl(file: File, cb: (url: string) => void) {
  const reader = new FileReader();
  reader.onload = () => cb(String(reader.result));
  reader.readAsDataURL(file);
}

export function GeradorPdf({ prefill }: { prefill: Prefill }) {
  const [tab, setTab] = useState<"dados" | "template">("dados");
  const [qr, setQr] = useState("");

  // Documento — código gerado só no cliente (evita divergência de hidratação SSR × cliente).
  const [code, setCode] = useState("");
  // Código aleatório só no cliente (Math.random difere entre SSR e cliente → hidratação).
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { setCode((c) => c || randomCode()); }, []);
  const [confirmed, setConfirmed] = useState(true);
  const [consultUrl, setConsultUrl] = useState("");

  // Resort
  const [hotelName, setHotelName] = useState(prefill.hotelName);
  const [hotelCity, setHotelCity] = useState(prefill.hotelCity);
  const [hotelLogoUrl, setHotelLogoUrl] = useState(prefill.hotelLogoUrl);
  const [hotelCnpj, setHotelCnpj] = useState("");
  const [hotelEmail, setHotelEmail] = useState(prefill.hotelEmail);
  const [hotelPhone, setHotelPhone] = useState(prefill.hotelWhatsapp);
  const [hotelAddress, setHotelAddress] = useState("");
  const [hotelLocation, setHotelLocation] = useState("");

  // Cliente
  const [guestName, setGuestName] = useState("");
  const [guestCpf, setGuestCpf] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [guestsList, setGuestsList] = useState("");

  // Pagamento
  const [paymentMethod, setPaymentMethod] = useState<string>("PIX");
  const [installments, setInstallments] = useState("");
  const [monthly, setMonthly] = useState("");

  // Reserva
  const [checkIn, setCheckIn] = useState("");
  const [checkInTime, setCheckInTime] = useState("14:00");
  const [checkOut, setCheckOut] = useState("");
  const [checkOutTime, setCheckOutTime] = useState("12:00");
  const [adults, setAdults] = useState("2");
  const [children, setChildren] = useState("0");
  const [rooms, setRooms] = useState("1");
  const [roomName, setRoomName] = useState("");
  const [roomImage, setRoomImage] = useState("");
  const [roomArea, setRoomArea] = useState("");
  const [roomDescription, setRoomDescription] = useState("");
  const [mealPlan, setMealPlan] = useState("");
  const [totalValue, setTotalValue] = useState("");
  const [discountPercent, setDiscountPercent] = useState("46");

  // Tema
  const [theme, setTheme] = useState<VoucherTheme>({ ...DEFAULT_THEME });

  const nights = useMemo(() => Math.max(0, nightsBetween(checkIn, checkOut)), [checkIn, checkOut]);

  // QR: gera a partir da URL de verificação (ou do código).
  useEffect(() => {
    const text = consultUrl.trim() || code.trim();
    let cancel = false;
    (async () => {
      if (!text) { if (!cancel) setQr(""); return; }
      try {
        const m = await import("qrcode");
        const u = await m.toDataURL(text, { margin: 1, width: 200 });
        if (!cancel) setQr(u);
      } catch {}
    })();
    return () => { cancel = true; };
  }, [consultUrl, code]);

  const data: VoucherData = {
    code: code || "—",
    hotelName, hotelCity, hotelLogoUrl, hotelWhatsapp: hotelPhone,
    hotelCnpj, hotelEmail, hotelPhone, hotelAddress, hotelLocation,
    guestName, guestCpf, guestEmail, guestPhone, guestsList,
    adults: Number(adults) || 0, children: Number(children) || 0,
    checkIn, checkInTime, checkOut, checkOutTime,
    rooms: Number(rooms) || 1, nights,
    totalPromoCents: reaisToCents(totalValue),
    discountPercent: Number(discountPercent) || 0,
    pricePromoCents: 0, priceOriginalCents: 0,
    roomName, roomImage, roomArea, roomCapacity: null, roomDescription, mealPlan,
    paymentMethod, paymentInstallments: Number(installments) || null, paymentMonthlyCents: reaisToCents(monthly) || null,
  };

  const setT = (patch: Partial<VoucherTheme>) => setTheme((t) => ({ ...t, ...patch }));
  const filename = `${guestName || "Voucher"} - ${hotelName || "Resort"} - ${code}`.replace(/[\\/:*?"<>|]+/g, " ");

  return (
    <div className="min-h-screen bg-slate-100 print:bg-white">
      {/* Barra superior (não imprime) */}
      <div className="no-print sticky top-0 z-20 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
          <h1 className="font-display text-lg font-bold text-slate-900">Gerador de PDF</h1>
          <div className="flex items-center gap-2">
            <div className="flex rounded-full bg-slate-100 p-1 text-sm">
              <button onClick={() => setTab("dados")} className={`rounded-full px-4 py-1.5 font-semibold ${tab === "dados" ? "bg-white shadow" : "text-slate-500"}`}>Dados</button>
              <button onClick={() => setTab("template")} className={`rounded-full px-4 py-1.5 font-semibold ${tab === "template" ? "bg-white shadow" : "text-slate-500"}`}>Template</button>
            </div>
            <PrintButton filename={filename} />
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 lg:grid-cols-[400px_1fr] print:block print:max-w-full print:p-0">
        {/* Painel (não imprime) */}
        <div className="no-print space-y-4">
          {tab === "dados" ? (
            <>
              <Card title="Documento">
                <Txt label="Nº da reserva" value={code} onChange={setCode} placeholder="NANNAI-123456" />
                <label className="block">
                  <span className={lbl}>Tipo de documento</span>
                  <select value={confirmed ? "confirmada" : "pre"} onChange={(e) => setConfirmed(e.target.value === "confirmada")} className={inp}>
                    <option value="confirmada">Reserva confirmada (cliente já pagou)</option>
                    <option value="pre">Pré-reserva (reservou a data, pagamento pendente)</option>
                  </select>
                </label>
                <Txt label="URL de verificação (QR)" value={consultUrl} onChange={setConsultUrl} placeholder="https://www.facasuareserva.online/comprovante/..." />
              </Card>

              <Card title="Logo + resort">
                <FileOrUrl label="Logo (arquivo ou URL)" url={hotelLogoUrl} onUrl={setHotelLogoUrl} />
                <Txt label="Nome do resort" value={hotelName} onChange={setHotelName} />
                <div className="grid grid-cols-2 gap-3">
                  <Txt label="CNPJ" value={hotelCnpj} onChange={setHotelCnpj} placeholder="00.000.000/0000-00" />
                  <Txt label="Cidade" value={hotelCity} onChange={setHotelCity} />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <Txt label="E-mail" value={hotelEmail} onChange={setHotelEmail} />
                  <Txt label="Telefone" value={hotelPhone} onChange={setHotelPhone} />
                </div>
                <Txt label="Endereço" value={hotelAddress} onChange={setHotelAddress} />
                <Txt label="Localização" value={hotelLocation} onChange={setHotelLocation} placeholder="Muro Alto · Ipojuca — PE" />
              </Card>

              <Card title="Cliente">
                <Txt label="Nome completo" value={guestName} onChange={setGuestName} />
                <div className="grid grid-cols-2 gap-3">
                  <Txt label="CPF" value={guestCpf} onChange={setGuestCpf} placeholder="000.000.000-00" />
                  <Txt label="Telefone" value={guestPhone} onChange={setGuestPhone} />
                </div>
                <Txt label="E-mail" value={guestEmail} onChange={setGuestEmail} />
                <label className="block"><span className={lbl}>Outros hóspedes (um nome por linha)</span><textarea value={guestsList} onChange={(e) => setGuestsList(e.target.value)} rows={3} className={inp} placeholder={"Ex.:\nMaria Souza\nPedro Souza"} /></label>
              </Card>

              <Card title="Pagamento">
                <label className="block">
                  <span className={lbl}>Forma de pagamento</span>
                  <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)} className={inp}>
                    {PAYMENTS.map((p) => <option key={p} value={p}>{p}</option>)}
                  </select>
                </label>
                {/cart/i.test(paymentMethod) && (
                  <div className="grid grid-cols-2 gap-3">
                    <Txt label="Parcelas (x)" value={installments} onChange={setInstallments} placeholder="10" type="number" />
                    <Txt label="Valor mensal (R$)" value={monthly} onChange={setMonthly} placeholder="652,00" />
                  </div>
                )}
                <div className="grid grid-cols-2 gap-3">
                  <Txt label="Valor total (R$)" value={totalValue} onChange={setTotalValue} placeholder="45.640,00" />
                  <Txt label="Desconto (%)" value={discountPercent} onChange={setDiscountPercent} type="number" />
                </div>
              </Card>

              <Card title="Reserva">
                <div className="grid grid-cols-2 gap-3">
                  <Txt label="Check-in" value={checkIn} onChange={setCheckIn} type="date" />
                  <Txt label="Hora" value={checkInTime} onChange={setCheckInTime} type="time" />
                  <Txt label="Check-out" value={checkOut} onChange={setCheckOut} type="date" />
                  <Txt label="Hora" value={checkOutTime} onChange={setCheckOutTime} type="time" />
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <Txt label="Adultos" value={adults} onChange={setAdults} type="number" />
                  <Txt label="Crianças" value={children} onChange={setChildren} type="number" />
                  <Txt label="Quartos" value={rooms} onChange={setRooms} type="number" />
                </div>
                <p className="text-xs text-slate-400">Diárias calculadas das datas: <strong>{nights}</strong></p>
                <Txt label="Acomodação (nome)" value={roomName} onChange={setRoomName} placeholder="Bangalô Vista Mar" />
                <FileOrUrl label="Foto do quarto (arquivo ou URL)" url={roomImage} onUrl={setRoomImage} />
                <Txt label="Área / metragem" value={roomArea} onChange={setRoomArea} placeholder="64 m²" />
                <label className="block"><span className={lbl}>Descrição do quarto</span><textarea value={roomDescription} onChange={(e) => setRoomDescription(e.target.value)} rows={2} className={inp} /></label>
                <label className="block"><span className={lbl}>Plano de alimentação</span><textarea value={mealPlan} onChange={(e) => setMealPlan(e.target.value)} rows={2} className={inp} placeholder="(vazio = texto all inclusive padrão)" /></label>
              </Card>
            </>
          ) : (
            <>
              <Card title="Modelos prontos">
                <div className="grid grid-cols-2 gap-2">
                  {Object.entries(VOUCHER_THEMES).map(([name, t]) => (
                    <button key={name} onClick={() => setTheme({ ...t })} className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-left text-sm font-medium hover:border-slate-400">
                      <span className="size-5 flex-none rounded" style={{ background: `linear-gradient(135deg, ${t.headerFrom}, ${t.headerTo})` }} />
                      {name}
                    </button>
                  ))}
                </div>
              </Card>

              <Card title="Cabeçalho (fundo)">
                <label className="block">
                  <span className={lbl}>Estilo do fundo</span>
                  <select value={theme.headerStyle} onChange={(e) => setT({ headerStyle: e.target.value as VoucherTheme["headerStyle"] })} className={inp}>
                    <option value="gradient">Degradê</option>
                    <option value="solid">Cor sólida</option>
                    <option value="pattern">Degradê + textura (pontos)</option>
                  </select>
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <Color label="Cor início" value={theme.headerFrom} onChange={(v) => setT({ headerFrom: v })} />
                  <Color label="Cor fim" value={theme.headerTo} onChange={(v) => setT({ headerTo: v })} />
                </div>
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={theme.shapes} onChange={(e) => setT({ shapes: e.target.checked })} /> Desenhos decorativos (círculos)</label>
              </Card>

              <Card title="Cores do documento">
                <div className="grid grid-cols-2 gap-3">
                  <Color label="Detalhe (dourado)" value={theme.accent} onChange={(v) => setT({ accent: v })} />
                  <Color label="Detalhe claro" value={theme.accentSoft} onChange={(v) => setT({ accentSoft: v })} />
                  <Color label="Detalhe escuro" value={theme.accentInk} onChange={(v) => setT({ accentInk: v })} />
                  <Color label="Títulos / texto" value={theme.ink} onChange={(v) => setT({ ink: v })} />
                  <Color label="Fundo do papel" value={theme.paper} onChange={(v) => setT({ paper: v })} />
                  <Color label="Fundo alimentação" value={theme.mealBg} onChange={(v) => setT({ mealBg: v })} />
                </div>
                <p className="text-xs text-slate-400">Blocos não preenchidos (ex.: Dados do resort) somem automaticamente — é a organização do documento.</p>
              </Card>
            </>
          )}
        </div>

        {/* Preview + impressão */}
        <div className="print:m-0">
          <style>{`@media print { .no-print { display:none !important; } @page { margin: 12mm; } body { background:#fff; } * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; } }`}</style>
          <VoucherDoc r={data} confirmed={confirmed} consultUrl={consultUrl} qr={qr} theme={theme} />
        </div>
      </div>
    </div>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
      <h2 className="text-sm font-bold text-slate-900">{title}</h2>
      {children}
    </section>
  );
}

function Color({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="block">
      <span className={lbl}>{label}</span>
      <div className="flex items-center gap-2">
        <input type="color" value={value} onChange={(e) => onChange(e.target.value)} className="h-9 w-10 flex-none cursor-pointer rounded border border-slate-300" />
        <input type="text" value={value} onChange={(e) => onChange(e.target.value)} className="w-full rounded-lg border border-slate-300 px-2 py-1.5 text-xs" />
      </div>
    </label>
  );
}

function FileOrUrl({ label, url, onUrl }: { label: string; url: string; onUrl: (v: string) => void }) {
  return (
    <div>
      <span className={lbl}>{label}</span>
      <div className="flex items-center gap-2">
        <input type="text" value={url.startsWith("data:") ? "(arquivo carregado)" : url} onChange={(e) => onUrl(e.target.value)} placeholder="https://…" className={inp} />
        <label className="flex-none cursor-pointer rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50">
          Arquivo
          <input type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) fileToDataUrl(f, onUrl); }} />
        </label>
      </div>
      {url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt="" className="mt-2 h-10 w-auto rounded border border-slate-200 bg-white object-contain p-1" />
      ) : null}
    </div>
  );
}
