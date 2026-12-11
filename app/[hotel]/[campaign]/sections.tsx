import Image from "next/image";
import Link from "next/link";
import {
  Check, Plane, Building2, ChevronRight, CalendarDays, ShieldCheck, MessageCircle, Lock,
  Martini, ChevronsDown, Palmtree, Waves, Award, Sun, CreditCard, DoorOpen, Utensils, Sparkles,
  Bath, BedDouble, Trees, Eye, Maximize2, Bell, BadgePercent, CalendarCheck, Baby, type LucideIcon,
} from "lucide-react";
import type { CampaignContent, FormConfig } from "@/app/lib/content";
import { centsToBRL } from "@/app/lib/reservation";
import type { RoomDTO } from "./reservar/ReservaFlow";
import { Reveal } from "@/app/components/Reveal";
import { Countdown } from "@/app/components/Countdown";
import { LeadForm } from "@/app/components/LeadForm";
import { Gallery } from "@/app/components/Gallery";
import { TestimonialRotator } from "@/app/components/TestimonialRotator";
import { HeroBg } from "@/app/components/HeroBg";
import { DSun, DPalm, DShell, DWave, DHibiscus, DMonstera, DStar, DLeaves } from "@/app/components/Doodles";
import { Faq } from "@/app/components/Faq";
import { RoomMedia } from "@/app/components/RoomMedia";

export type HotelInfo = {
  name: string;
  logoUrl?: string | null;
  whatsapp?: string | null;
  email?: string | null;
  instagram?: string | null;
  facebook?: string | null;
};

const SectionTitle = ({ kicker, title, brand, light }: { kicker?: string; title?: string; brand: string; light?: boolean }) => (
  <div className="mb-12 text-center">
    <div className="mb-4 flex items-center justify-center gap-3">
      <span className="h-px w-8" style={{ backgroundColor: brand }} />
      <p className="text-xs font-semibold uppercase tracking-[0.3em]" style={{ color: brand }}>
        {kicker || "Black Friday"}
      </p>
      <span className="h-px w-8" style={{ backgroundColor: brand }} />
    </div>
    {title && <h2 className={`font-display text-3xl font-semibold tracking-tight sm:text-5xl ${light ? "text-white" : "text-[color:var(--color-ink)]"}`}>{title}</h2>}
  </div>
);

// Moldura "ondulada" arredondada (variante samoa): borda com recortes ondulados em volta da foto.
// A onda é um SVG repetido nas bordas via mask; cai para cantos arredondados simples se o mask falhar.
function WavyFrame({ src, alt, accent, flip }: { src: string; alt: string; accent: string; flip?: boolean }) {
  return (
    <div className="relative">
      {/* moldura externa deslocada com cantos arredondados */}
      <span className={`pointer-events-none absolute -inset-3 rounded-[2.75rem] border-2 ${flip ? "rotate-[-1.2deg]" : "rotate-[1.2deg]"}`} style={{ borderColor: accent }} aria-hidden />
      {/* faixa ondulada decorativa no topo */}
      <svg className="pointer-events-none absolute -top-3 left-6 right-6 z-10 h-3 w-[calc(100%-3rem)]" viewBox="0 0 120 10" preserveAspectRatio="none" fill="none" aria-hidden>
        <path d="M0 8 Q 10 0 20 8 T 40 8 T 60 8 T 80 8 T 100 8 T 120 8" stroke={accent} strokeWidth="2" strokeLinecap="round" />
      </svg>
      <div className="relative aspect-[4/5] overflow-hidden rounded-[2.25rem] shadow-2xl ring-1 ring-black/10">
        <Image src={src} alt={alt} fill sizes="(max-width:1024px) 100vw, 50vw" className="object-cover transition duration-700 hover:scale-105" />
      </div>
    </div>
  );
}

// Selos de premiação (variante samoa): imagens oficiais auto-hospedadas (WTA, Travelers' Choice).
export function Seals({ items, brand }: { items: { src: string; title: string; subtitle: string }[]; brand: string }) {
  if (!items.length) return null;
  return (
    <section className="border-b border-[color:var(--color-line)] bg-white px-5 py-10">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-center gap-x-12 gap-y-6">
        {items.map((it) => (
          <Reveal key={it.title}>
            <div className="flex items-center gap-3 text-left">
              <Image src={it.src} alt={it.title} width={64} height={64} className="h-16 w-auto object-contain" />
              <div>
                <p className="text-sm font-bold leading-tight" style={{ color: brand }}>{it.title}</p>
                <p className="mt-0.5 text-xs font-semibold uppercase tracking-wide text-[color:var(--color-mute)]">{it.subtitle}</p>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

// ── Barra promocional ─────────────────────────────────────────────────────────
export function PromoBar({ data }: { data: CampaignContent["promo"]; brand: string }) {
  if (!data.text) return null;
  return (
    <div className="sticky top-0 z-40 bg-black px-4 py-2.5 text-center text-[13px] font-medium tracking-wide text-white">
      <div className="mx-auto flex max-w-5xl items-center justify-center gap-2">
        <span className="inline-block size-1.5 rounded-full bg-[#facc15]" />
        <span>{data.text}</span>
        {data.cta && data.ctaHref && (
          <a href={data.ctaHref} className="ml-1 inline-flex items-center gap-0.5 font-bold text-[#facc15] underline-offset-2 hover:underline">
            {data.cta} <ChevronRight className="size-3.5" />
          </a>
        )}
      </div>
    </div>
  );
}

// ── Hero ───────────────────────────────────────────────────────────────────────
export function Hero({
  data,
  countdown,
  showCountdown,
  hotel,
  accent,
  trust,
  reservarPath,
  reserveFirst,
  variant,
}: {
  data: CampaignContent["hero"];
  countdown: CampaignContent["countdown"];
  showCountdown: boolean;
  hotel: HotelInfo;
  accent: string;
  trust: string[];
  reservarPath?: string;
  reserveFirst?: boolean;
  variant?: string;
}) {
  const endLabel = countdown.endsAt ? shortDate(countdown.endsAt) : "";
  return (
    <section className="relative flex min-h-[94vh] flex-col overflow-hidden text-white">
      <div className="absolute inset-0">
        <HeroBg images={data.images ?? []} bgDesktop={data.bgDesktop} bgMobile={data.bgMobile} videoUrl={data.videoUrl} kenburns={variant === "coastal" || variant === "samoa" || variant === "oca" || variant === "brisa"} />
      </div>
      <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/30 to-black/80" />
      <div className="absolute inset-0 bg-black" style={{ opacity: data.overlay * 0.4 }} />

      {/* Barra de menu transparente levemente escurecida (deixa ver o hero, mas o logo fica nítido) */}
      <div className="relative z-10 flex items-center justify-between bg-gradient-to-b from-black/55 via-black/20 to-transparent px-5 py-5 sm:px-8">
        {hotel.logoUrl ? (
          variant === "samoa" || variant === "brisa" ? (
            // Logo com fundo próprio (navy/negativo) direto sobre a foto do hero — sem badge branco.
            <Image src={hotel.logoUrl} alt={hotel.name} width={220} height={64} className="h-12 w-auto rounded-md object-contain shadow-lg drop-shadow-[0_2px_8px_rgba(0,0,0,.6)] sm:h-16" />
          ) : variant === "oca" ? (
            // Logo transparente (grafite + fogo): brilho escuro radial atrás + halo claro — legível sobre qualquer foto.
            <span className="relative inline-flex items-center">
              <span aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 h-[170%] w-[135%] -translate-x-1/2 -translate-y-1/2" style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,.62), rgba(0,0,0,.3) 50%, transparent 74%)", filter: "blur(7px)" }} />
              <Image src={hotel.logoUrl} alt={hotel.name} width={340} height={114} className="relative h-14 w-auto object-contain drop-shadow-[0_0_10px_rgba(255,255,255,.5)] sm:h-[72px]" />
            </span>
          ) : (
            <Image src={hotel.logoUrl} alt={hotel.name} width={150} height={48} className="h-10 w-auto rounded-lg bg-white/95 object-contain p-1.5 shadow-md sm:h-12" />
          )
        ) : (
          <span className="font-display text-lg font-semibold tracking-tight drop-shadow sm:text-xl">{hotel.name}</span>
        )}
        <a href={reservarPath || "#form"} className="rounded-md px-4 py-2 text-sm font-bold uppercase tracking-wide text-black shadow-lg transition hover:brightness-110" style={{ backgroundColor: accent }}>
          Reservar
        </a>
      </div>

      {/* Centro (padrão e brisa) · canto inferior esquerdo (oca) */}
      <div className={`relative z-10 flex flex-1 flex-col px-5 pb-8 ${variant === "oca" ? "mx-auto w-full max-w-6xl items-start justify-end pb-16 text-left sm:px-8" : "items-center justify-center text-center"}`}>
        <Reveal>
          <div className={`flex flex-col gap-4 ${variant === "oca" ? "max-w-3xl items-start" : "items-center"}`}>
            {variant === "brisa" ? <Waves className="size-9 drop-shadow" style={{ color: accent }} /> : variant === "oca" ? <span className="h-1 w-16 rounded-full" style={{ backgroundColor: accent }} /> : <Sun className="size-8 drop-shadow" style={{ color: accent }} />}
            <h1 className={`text-balance font-display font-semibold leading-[1.08] drop-shadow-lg sm:leading-[1.05] ${variant === "oca" ? "max-w-[18ch] text-5xl sm:text-6xl lg:text-[5rem]" : "mx-auto max-w-[15ch] text-4xl sm:text-6xl lg:text-7xl"}`}>
              {data.title}
            </h1>
            <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-white/85 sm:text-sm sm:tracking-[0.4em]">{hotel.name}</p>

            {/* selos laterais: data + oferta */}
            <div className={`mt-2 flex flex-wrap items-center gap-3 ${variant === "oca" ? "justify-start" : "justify-center"}`}>
              {endLabel && (
                <span className="inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-bold uppercase tracking-wide backdrop-blur" style={{ borderColor: `${accent}80`, backgroundColor: "rgba(0,0,0,.35)" }}>
                  <CalendarDays className="size-4" style={{ color: accent }} /> Até {endLabel}
                </span>
              )}
              {data.offer && (
                <span className="inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-bold uppercase tracking-wide backdrop-blur" style={{ borderColor: `${accent}80`, backgroundColor: "rgba(0,0,0,.35)" }}>
                  <ChevronsDown className="size-4" style={{ color: accent }} /> {data.offer}
                </span>
              )}
            </div>

            {data.subtitle && <p className="mt-2 max-w-2xl text-base text-white/90 sm:text-lg">{data.subtitle}</p>}
          </div>
        </Reveal>

        {/* contador grande */}
        {showCountdown && countdown.endsAt && (
          <div className="mt-8 flex flex-col items-center gap-3">
            <span className="text-xs font-bold uppercase tracking-[0.4em] text-white/80">Faltam</span>
            <Countdown endsAt={countdown.endsAt} finishedMessage={countdown.finishedMessage} accent={accent} />
          </div>
        )}

        {/* CTAs */}
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <a href={reserveFirst && reservarPath ? reservarPath : "#form"} className="inline-flex items-center justify-center rounded-full px-8 py-4 text-base font-semibold text-black shadow-xl transition hover:-translate-y-0.5 hover:brightness-110" style={{ backgroundColor: accent }}>
            {reserveFirst ? "Reservar agora" : data.ctaLabel}
          </a>
          {reservarPath && !reserveFirst && (
            <a href={reservarPath} className="inline-flex items-center justify-center gap-2 rounded-full border border-white/50 bg-white/5 px-7 py-4 text-base font-semibold text-white backdrop-blur transition hover:bg-white/15">
              <CalendarDays className="size-5" /> Reservar agora
            </a>
          )}
        </div>
        {trust.length > 0 && (
          <ul className="mt-6 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm text-white/85">
            {trust.map((t) => (
              <li key={t} className="flex items-center gap-1.5">
                <Check className="size-4" style={{ color: accent }} /> {t}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

/** "2026-12-10T..." → "10 DEZ" (sem drift, fuso Brasil). */
function shortDate(iso: string): string {
  const d = new Date(iso);
  if (!Number.isFinite(d.getTime())) return "";
  return new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short", timeZone: "America/Sao_Paulo" }).format(d).replace(".", "").toUpperCase();
}

// ── Aviso de urgência (abaixo do hero) ────────────────────────────────────────
export function UrgencyBand({ brand, accent, reservarPath, reserveFirst, image }: { brand: string; accent: string; reservarPath?: string; reserveFirst?: boolean; image?: string }) {
  return (
    <section className="relative overflow-hidden px-5 py-20 text-center text-white" style={image ? undefined : { background: `linear-gradient(120deg, color-mix(in srgb, ${brand} 80%, #000), ${brand})` }}>
      {image && (
        <>
          <div className="absolute inset-0">
            <HeroBg images={[]} bgDesktop={image} />
          </div>
          <div className="absolute inset-0" style={{ background: `linear-gradient(120deg, color-mix(in srgb, ${brand} 85%, transparent), rgba(0,0,0,.7))` }} />
        </>
      )}
      <DHibiscus className="sway absolute right-3 top-5 z-10 size-12 opacity-95 sm:right-16 sm:size-20" />
      <DStar className="pulse-soft absolute left-4 top-1/3 z-10 hidden size-11 opacity-90 sm:block sm:left-14 sm:size-14" />
      <DShell className="bob absolute bottom-8 left-1/2 z-10 hidden size-12 -translate-x-1/2 opacity-80 sm:block" />
      <Reveal>
        <div className="relative z-10 mx-auto max-w-3xl">
          <p className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] ring-1 ring-white/20">
            <Sparkles className="size-4" style={{ color: accent }} /> Natal &amp; Ano Novo
          </p>
          <h2 className="font-display text-3xl font-bold leading-tight sm:text-4xl">
            Passe o <span style={{ color: accent }}>Natal e o Ano Novo</span> no melhor hotel do Brasil
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-white/85">
            A Black Friday já começou — garanta as melhores datas de dezembro e janeiro antes que as acomodações se esgotem.
          </p>
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <a href={reserveFirst && reservarPath ? reservarPath : "#form"} className="inline-flex items-center justify-center rounded-full px-8 py-4 text-base font-semibold text-black shadow-xl transition hover:-translate-y-0.5 hover:brightness-110" style={{ backgroundColor: accent }}>
              {reserveFirst ? "Montar minha reserva" : "Quero as ofertas"}
            </a>
            {reservarPath && !reserveFirst && (
              <a href={reservarPath} className="inline-flex items-center justify-center gap-2 rounded-full border border-white/40 px-7 py-4 text-base font-semibold text-white transition hover:bg-white/10">
                <CalendarDays className="size-5" /> Montar minha reserva
              </a>
            )}
          </div>
        </div>
      </Reveal>
    </section>
  );
}

// ── CTA de reserva pelo WhatsApp (logo no início) ─────────────────────────────
// Gancho forte + botão verde WhatsApp que leva ao número configurado do resort.
export function WhatsAppCta({ brand, accent, href }: { brand: string; accent: string; href: string }) {
  return (
    <section className="relative overflow-hidden px-5 py-12 text-center text-white" style={{ background: `linear-gradient(120deg, color-mix(in srgb, ${brand} 85%, #000), ${brand})` }}>
      <DHibiscus className="sway absolute right-4 top-4 z-0 size-12 opacity-80 sm:size-16" />
      <DStar className="pulse-soft absolute left-5 top-1/2 z-0 hidden size-10 opacity-80 sm:block" />
      <Reveal>
        <div className="relative z-10 mx-auto max-w-2xl">
          <p className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] ring-1 ring-white/20">
            <MessageCircle className="size-4" style={{ color: accent }} /> Reserva pelo WhatsApp
          </p>
          <h2 className="font-display text-2xl font-bold leading-tight sm:text-3xl">
            Garanta suas datas falando <span style={{ color: accent }}>agora pelo WhatsApp</span>
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-white/85">
            Atendimento rápido e sem compromisso. Tire suas dúvidas e garanta a melhor condição antes que as acomodações se esgotem.
          </p>
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            data-track="whatsapp_cta_topo"
            className="mt-6 inline-flex items-center justify-center gap-2 rounded-full px-8 py-4 text-base font-bold text-white shadow-xl transition hover:-translate-y-0.5 hover:brightness-110"
            style={{ backgroundColor: "#25D366" }}
          >
            <MessageCircle className="size-5" /> Reservar pelo WhatsApp
          </a>
        </div>
      </Reveal>
    </section>
  );
}

// ── Oferta em destaque: pacote 5 dias / 4 noites ──────────────────────────────
// Preço "a partir de" derivado do quarto mais barato × noites (verídico por resort);
// o CTA leva à página de reserva, onde o hóspede escolhe as datas reais.
export function OfferHighlight({
  brand,
  accent,
  reservarPath,
  image,
  perNightCents,
  totalPromoCents,
  totalOriginalCents,
  discount,
  nights,
  variant,
}: {
  brand: string;
  accent: string;
  reservarPath: string;
  image?: string;
  perNightCents: number;
  totalPromoCents: number;
  totalOriginalCents: number;
  discount: number;
  nights: number;
  variant?: string;
}) {
  // brisa: overlay escuro NEUTRO (menos azulado) p/ o pôr do sol da foto aparecer; demais: tom da marca.
  const overlay = variant === "brisa"
    ? "linear-gradient(135deg, rgba(14,18,24,.82) 0%, rgba(0,0,0,.85) 100%)"
    : `linear-gradient(135deg, color-mix(in srgb, ${brand} 92%, #000) 0%, rgba(0,0,0,.84) 100%)`;
  return (
    <section className="relative overflow-hidden px-5 py-24 text-white">
      <div className="absolute inset-0">
        <HeroBg images={[]} bgDesktop={image} />
      </div>
      <div className="absolute inset-0" style={{ background: overlay }} />
      <DSun className="spin-slow absolute left-4 top-8 z-10 hidden size-12 opacity-80 sm:block sm:left-14 sm:size-16" />
      <DPalm className="sway absolute bottom-8 right-4 z-10 hidden size-14 opacity-80 sm:block sm:right-16 sm:size-20" />
      <Reveal>
        <div className="relative z-10 mx-auto max-w-4xl text-center">
          <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.25em] ring-1 ring-white/25">
            <Sparkles className="pulse-soft size-4" style={{ color: accent }} /> Oferta relâmpago · 5 dias
          </p>
          <h2 className="mx-auto mt-5 max-w-[18ch] text-balance font-display text-3xl font-bold leading-tight sm:text-5xl">
            Cinco dias que a sua família vai <span style={{ color: accent }}>lembrar pra sempre</span>
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-white/85">
            O ano inteiro passa correndo — mas alguns dias ficam para a vida toda. Reserve agora a escapada dos seus sonhos com a melhor tarifa que já oferecemos.
          </p>

          <div className="floaty-slow mx-auto mt-10 grid max-w-3xl gap-6 rounded-3xl bg-white/10 p-7 text-left ring-1 ring-white/20 backdrop-blur sm:grid-cols-[1fr_auto] sm:items-center">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/70">
                Pacote 5 dias · {nights} noites · a partir de
              </p>
              <div className="mt-1 flex flex-wrap items-end gap-3">
                <span className="text-4xl font-semibold tabular-nums tracking-tight sm:text-5xl" style={{ color: accent }}>{centsToBRL(totalPromoCents)}</span>
                {discount > 0 && <span className="text-lg tabular-nums text-white/60 line-through">{centsToBRL(totalOriginalCents)}</span>}
              </div>
              <p className="mt-1.5 flex flex-wrap items-center gap-2 text-sm text-white/80">
                Equivale a {centsToBRL(perNightCents)} / noite
                {discount > 0 && (
                  <span className="softpop inline-block rounded-full px-2 py-0.5 text-xs font-bold text-black" style={{ backgroundColor: accent }}>{discount}% OFF</span>
                )}
              </p>
            </div>
            <a href={reservarPath} className="inline-flex items-center justify-center gap-2 rounded-full px-8 py-4 text-center text-base font-semibold text-black shadow-xl ring-2 ring-white/0 transition duration-300 hover:-translate-y-0.5 hover:scale-[1.03] hover:shadow-2xl hover:ring-white/50 hover:brightness-110" style={{ backgroundColor: accent }}>
              Garantir meus 5 dias →
            </a>
          </div>
          <p className="mt-5 text-xs text-white/70">
            Tarifa e disponibilidade limitadas · válido para novas reservas · condições confirmadas no atendimento.
          </p>
        </div>
      </Reveal>
    </section>
  );
}

// ── Selos de confiança (logo abaixo do hero) ──────────────────────────────────
export function TrustBadges({ brand, allInclusive }: { brand: string; allInclusive?: boolean }) {
  const items = [
    { icon: CreditCard, title: "10x sem juros", text: "Parcele no cartão em até 10x sem juros." },
    { icon: BadgePercent, title: "5% de desconto no Pix", text: "Pague à vista no Pix e economize 5%." },
    allInclusive
      ? { icon: Utensils, title: "All inclusive", text: "Refeições, bebidas e drinks inclusos na sua diária." }
      : { icon: Utensils, title: "Meia pensão", text: "Café da manhã e jantar inclusos na sua diária." },
    { icon: CalendarCheck, title: "Cancelamento grátis", text: "Flexibilidade para remarcar ou cancelar conforme as regras." },
  ];
  return (
    <section className="border-b border-[color:var(--color-line)] bg-white px-5 py-10">
      <div className="mx-auto grid max-w-6xl gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((it) => (
          <Reveal key={it.title}>
            <div className="flex h-full items-start gap-3">
              <it.icon className="size-7 shrink-0" style={{ color: brand }} strokeWidth={1.75} />
              <div>
                <p className="text-[15px] font-bold tracking-tight text-[color:var(--color-ink)]">{it.title}</p>
                <p className="mt-0.5 text-[13px] leading-snug text-[color:var(--color-mute)]">{it.text}</p>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
      <div className="mx-auto mt-6 max-w-6xl">
        <div className="flex items-center justify-center gap-3 rounded-2xl border px-5 py-4 text-center" style={{ backgroundColor: `${brand}0d`, borderColor: `${brand}33` }}>
          <Baby className="size-6 shrink-0" style={{ color: brand }} />
          <p className="text-sm font-semibold text-[color:var(--color-ink)] sm:text-base">
            <span style={{ color: brand }}>Crianças de até 12 anos não pagam hospedagem</span> (max: 2 crianças).
          </p>
        </div>
      </div>
      <p className="mx-auto mt-5 max-w-6xl text-center text-xs text-[color:var(--color-mute)]">
        Condições sujeitas à categoria de acomodação e à tarifa. Confirme as regras com o atendimento ao solicitar sua reserva.
      </p>
    </section>
  );
}

// ── Formulário / Lista VIP ──────────────────────────────────────────────────────
export function FormSection({ form, campaignId, brand, hero, reservarPath }: { form: FormConfig; campaignId: string; brand: string; hero: CampaignContent["hero"]; reservarPath?: string }) {
  return (
    <section id="form" className="bg-[color:var(--color-sand)]/85 px-5 py-20">
      <div className="mx-auto grid max-w-5xl items-center gap-10 lg:grid-cols-2">
        <Reveal>
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em]" style={{ color: brand }}>
            Acesso exclusivo
          </p>
          <h2 className="font-display text-3xl font-semibold sm:text-4xl">{hero.title}</h2>
          <p className="mt-4 text-lg text-[color:var(--color-mute)]">
            Preencha seus dados e seja o primeiro a receber as condições especiais desta campanha, direto no seu WhatsApp.
          </p>
          <p className="mt-3 text-sm text-[color:var(--color-mute)]">
            <strong className="text-[color:var(--color-ink)]">A reserva é realizada e confirmada diretamente pelo WhatsApp do resort</strong>, com a validação da reserva e o pagamento. O envio do formulário é apenas uma solicitação.
          </p>
        </Reveal>
        <Reveal delay={0.1}>
          <LeadForm campaignId={campaignId} form={form} brand={brand} reservarPath={reservarPath} />
        </Reveal>
      </div>
    </section>
  );
}

// ── Benefícios ──────────────────────────────────────────────────────────────────
const HEX = "polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%)";

// Mapeia a palavra-chave do benefício (campo icon) ou o título para um ícone original.
function emblemIcon(keyword: string | undefined, title: string): LucideIcon {
  const s = `${keyword ?? ""} ${title}`.toLowerCase();
  if (/mar|praia|beira|frente/.test(s)) return Palmtree;
  if (/estrutura|piscina|lazer|completa/.test(s)) return Waves;
  if (/all.?inclusive|bebida|drink|premium/.test(s)) return Martini;
  if (/gastronom|refei|restaurante/.test(s)) return Utensils;
  if (/melhor|premi|resort|n.?1|número 1|estrela/.test(s)) return Award;
  if (/destino|para[íi]|paisag|sol|natureza/.test(s)) return Sun;
  if (/parcel|juros|10x|pagamento|cart[ãa]o/.test(s)) return CreditCard;
  if (/cancel|flex[íi]vel|gr[áa]tis/.test(s)) return DoorOpen;
  return Sparkles;
}

// Ícone por comodidade (substitui o "check" genérico por algo coerente com a frase).
function featureIcon(text: string): LucideIcon {
  const s = text.toLowerCase();
  if (/piscina|hidro|espelho|climatizada/.test(s)) return Waves;
  if (/vista|mar|praia|paisag|muro alto/.test(s)) return Eye;
  if (/varanda|gazebo|jardim|ajardinada/.test(s)) return Trees;
  if (/banheira|imersão/.test(s)) return Bath;
  if (/cama|king|duplex|super/.test(s)) return BedDouble;
  if (/mordomia|serviço|atend/.test(s)) return Bell;
  if (/m²|área|unidade/.test(s)) return Maximize2;
  return Check;
}

// Seção "Motivos" como faixa de emblemas hexagonais (editável no painel via Benefícios).
export function Benefits({ data, accent, variant }: { data: CampaignContent["benefits"]; accent?: string; variant?: string }) {
  if (!data.items.length) return null;
  const mid = Math.floor(data.items.length / 2);
  const samoa = variant === "samoa";
  const oca = variant === "oca";
  const brisa = variant === "brisa";
  const themed = variant === "coastal" || samoa || oca || brisa; // usa o accent do tema em vez do verde padrão
  const line = brisa ? (accent || "#f2b44a") : oca ? (accent || "#f2c06a") : samoa ? (accent || "#b7d05d") : variant === "coastal" ? (accent || "#cfa24e") : "#2ecc71";
  const glow = brisa
    ? "drop-shadow(0 0 12px rgba(242,180,74,.5))"
    : oca
    ? "drop-shadow(0 0 12px rgba(242,192,106,.5))"
    : samoa
      ? "drop-shadow(0 0 12px rgba(183,208,93,.5))"
      : variant === "coastal"
        ? "drop-shadow(0 0 12px rgba(207,162,78,.5))"
        : "drop-shadow(0 0 12px rgba(46,204,113,.55))";
  const sectionBg = brisa ? "#ffffff" : oca ? "#2b2f33" : samoa ? "#1a1f12" : "#06232b"; // brisa: fundo branco; oca: grafite; samoa: olive; coastal: teal
  const shapeStyle = brisa ? {} : { clipPath: HEX }; // brisa usa círculos; demais, hexágono
  const shapeCls = brisa ? "rounded-full" : "";
  const bigBg = brisa ? "#0a2036" : themed ? sectionBg : "#06201d"; // brisa: centro do emblema maior fica navy (contraste no fundo branco)
  return (
    <section className={`px-5 py-20 ${brisa ? "bg-white text-[color:var(--color-ink)]" : "bg-black text-white"}`} style={themed ? { backgroundColor: sectionBg } : undefined}>
      <div className="mx-auto max-w-5xl">
        <Reveal>
          <SectionTitle kicker="Por que escolher" title={data.title} brand={brisa ? "#0c2a4a" : line} light={!brisa} />
        </Reveal>
        <div className="flex flex-wrap items-start justify-center gap-x-6 gap-y-9 sm:gap-x-9">
          {data.items.map((b, i) => {
            const Icon = emblemIcon(b.icon, b.title);
            const big = i === mid;
            const size = big ? "size-40 sm:size-48" : "size-36 sm:size-40";
            return (
              <Reveal key={i} delay={i * 0.04}>
                <figure className="floaty flex w-36 flex-col items-center text-center sm:w-40" style={{ animationDelay: `${i * 0.45}s` }}>
                  {/* contorno duplo teal com brilho, sobre preto (estilo do print) */}
                  <div className={`relative ${size} ${shapeCls} ${brisa ? "glow-pulse" : ""}`} style={{ ...shapeStyle, background: line, filter: glow }}>
                    <div className={`absolute inset-[3px] ${shapeCls}`} style={{ ...shapeStyle, background: "#000" }}>
                      <div className={`absolute inset-[6px] ${shapeCls}`} style={{ ...shapeStyle, background: line }}>
                        <div className={`absolute inset-[2px] flex flex-col items-center justify-center gap-2 ${shapeCls}`} style={{ ...shapeStyle, background: big ? bigBg : "#000" }}>
                          <Icon className={big ? "size-9" : "size-7"} style={{ color: big ? line : "#ffffff" }} strokeWidth={1.6} />
                          <figcaption className="mx-auto max-w-[62%] text-[9.5px] font-bold uppercase leading-[1.12] tracking-wide text-white">{b.title}</figcaption>
                        </div>
                      </div>
                    </div>
                  </div>
                </figure>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// ── Apresentação do hotel ─────────────────────────────────────────────────────
export function About({ data, brand, accent, variant }: { data: CampaignContent["about"]; brand: string; accent: string; variant?: string }) {
  if (!data.text && !data.images.length) return null;
  return (
    <section className="relative overflow-hidden bg-[color:var(--color-sand)]/85 px-5 py-24">
      <DMonstera className="sway absolute right-2 top-1/4 z-10 hidden size-16 opacity-70 sm:block sm:right-10 sm:size-24" />
      <DStar className="pulse-soft absolute bottom-16 left-6 z-10 hidden size-12 opacity-70 sm:block sm:size-16" />
      <div className="relative mx-auto grid max-w-6xl items-center gap-14 lg:grid-cols-2 lg:gap-20">
        <Reveal>
          {data.images[0] && (
            variant === "samoa" ? (
              <WavyFrame src={data.images[0]} alt={data.title} accent={accent} />
            ) : (
              <div className="relative">
                <span className="pointer-events-none absolute -bottom-5 -right-5 hidden h-full w-full border lg:block" style={{ borderColor: accent }} />
                <div className="relative aspect-[4/5] overflow-hidden rounded-2xl shadow-2xl ring-1 ring-black/5 lg:rounded-none">
                  <Image src={data.images[0]} alt={data.title} fill sizes="(max-width:1024px) 100vw, 50vw" className="object-cover" />
                </div>
              </div>
            )
          )}
        </Reveal>
        <Reveal delay={0.1}>
          <div className="mb-4 flex items-center gap-3">
            <span className="h-px w-10" style={{ backgroundColor: accent }} />
            <span className="text-xs font-semibold uppercase tracking-[0.3em]" style={{ color: brand }}>O resort</span>
          </div>
          <h2 className="font-display text-3xl font-semibold leading-tight sm:text-[2.6rem]">{data.title}</h2>
          {data.text && <p className="mt-5 whitespace-pre-line text-lg leading-relaxed text-[color:var(--color-mute)]">{data.text}</p>}
          {data.highlights.length > 0 && (
            <ul className="mt-7 grid gap-4 sm:grid-cols-2">
              {data.highlights.map((h, i) => {
                const Icon = emblemIcon(undefined, h);
                return (
                  <li key={i} className="flex items-center gap-3 text-[color:var(--color-ink)]">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-full ring-1" style={{ color: brand, borderColor: accent, backgroundColor: `${brand}0d` }}>
                      <Icon className="size-5" strokeWidth={1.75} />
                    </span>
                    <span className="text-[15px]">{h}</span>
                  </li>
                );
              })}
            </ul>
          )}
        </Reveal>
      </div>
    </section>
  );
}

// ── Galeria ──────────────────────────────────────────────────────────────────
export function GallerySection({ data, brand }: { data: CampaignContent["gallery"]; brand: string }) {
  if (!data.images.length) return null;
  return (
    <section className="relative overflow-hidden bg-[color:var(--color-sand)]/85 px-5 py-24">
      {/* acentos tropicais (decorativos) */}
      <DSun className="spin-slow absolute left-3 top-5 size-10 opacity-80 sm:left-10 sm:top-20 sm:size-14" />
      <DPalm className="sway absolute right-4 top-1/3 hidden size-12 opacity-80 sm:block sm:right-14 sm:size-16" />
      <DWave className="floaty absolute left-1/4 top-1/2 hidden h-8 w-12 opacity-70 sm:block sm:h-12 sm:w-20" />
      <DShell className="bob absolute bottom-8 right-4 size-9 opacity-75 sm:bottom-16 sm:right-20 sm:size-12" />
      <DHibiscus className="pulse-soft absolute bottom-10 left-6 hidden size-11 opacity-80 sm:block sm:size-14" />
      <div className="relative mx-auto max-w-6xl">
        <Reveal>
          <SectionTitle kicker="Momentos" title={data.title} brand={brand} />
        </Reveal>
        <Gallery images={data.images} />
      </div>
    </section>
  );
}

// ── Acomodações ────────────────────────────────────────────────────────────────
type AccCard = {
  name: string;
  image?: string;
  images?: string[];
  capacity?: string;
  description?: string;
  features: string[];
  originalCents?: number;
  promoCents?: number;
  discount?: number;
  priceText?: string;
  badge?: number | null;
  pensaoCompletaCents?: number;
};

// Prioriza os quartos do painel (rooms) para refletir imagem/preço/infos editados no admin;
// cai para os itens de conteúdo (content) quando não há quartos cadastrados.
export function Accommodations({ data, brand, rooms }: { data: CampaignContent["accommodations"]; brand: string; rooms?: RoomDTO[] }) {
  const cards: AccCard[] = rooms && rooms.length
    ? rooms.map((r) => ({
        name: r.name,
        image: r.mainImage || undefined,
        images: r.images?.length ? r.images : r.mainImage ? [r.mainImage] : undefined,
        capacity: `${r.beds ? `${r.beds} · ` : ""}até ${r.maxAdults + r.maxChildren} hóspedes`,
        description: r.description || undefined,
        features: r.amenities,
        originalCents: r.priceOriginalCents,
        promoCents: r.pricePromoCents,
        discount: r.discountPercent,
        badge: r.badgeCount,
        pensaoCompletaCents: r.pensaoCompletaCents,
      }))
    : data.items.map((a) => ({
        name: a.name,
        image: a.image,
        capacity: a.capacity,
        description: a.description,
        features: a.features ?? [],
        priceText: a.price,
      }));
  if (!cards.length) return null;
  return (
    <section className="bg-[color:var(--color-sand)]/85 px-5 py-20">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <SectionTitle title={data.title} brand={brand} />
        </Reveal>
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {cards.map((c, i) => {
            const hasDiscount = c.originalCents != null && c.promoCents != null && (c.discount ?? 0) > 0 && c.originalCents > c.promoCents;
            return (
              <Reveal key={i} delay={i * 0.05}>
                <article className="group flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-black/5 transition duration-300 hover:-translate-y-1 hover:shadow-xl">
                  {c.images && c.images.length > 1 ? (
                    <RoomMedia images={c.images} alt={c.name} badge={c.badge} brand={brand} />
                  ) : c.image ? (
                    <div className="relative aspect-4/3 overflow-hidden">
                      <Image src={c.image} alt={c.name} fill sizes="(max-width:768px) 100vw, 33vw" className="object-cover transition duration-500 group-hover:scale-105" />
                      {c.badge && c.badge > 0 ? (
                        <span className="absolute left-3 top-3 rounded-full bg-black/70 px-2.5 py-1 text-xs font-semibold text-white">Restam apenas {c.badge}</span>
                      ) : null}
                    </div>
                  ) : null}
                  <div className="flex flex-1 flex-col p-6">
                    <h3 className="font-display text-xl font-semibold">{c.name}</h3>
                    {c.capacity && <p className="mt-1 text-sm text-[color:var(--color-mute)]">{c.capacity}</p>}
                    {c.description && <p className="mt-2 text-[color:var(--color-mute)]">{c.description}</p>}
                    {c.features.length > 0 && (
                      <ul className="mt-3 space-y-1 text-sm text-[color:var(--color-mute)]">
                        {c.features.slice(0, 5).map((f, j) => {
                          const FIcon = featureIcon(f);
                          return (
                            <li key={j} className="flex items-center gap-2">
                              <FIcon className="size-4 shrink-0" style={{ color: brand }} strokeWidth={1.75} /> {f}
                            </li>
                          );
                        })}
                      </ul>
                    )}
                    {hasDiscount ? (
                      <div className="mt-4">
                        <p className="text-xs uppercase tracking-wide text-[color:var(--color-mute)]">Diária a partir de</p>
                        <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1">
                          <span className="text-xl font-bold" style={{ color: brand }}>{centsToBRL(c.promoCents!)}</span>
                          <span className="text-sm text-slate-400 line-through">{centsToBRL(c.originalCents!)}</span>
                          <span className="rounded-full px-2 py-0.5 text-xs font-bold text-white" style={{ backgroundColor: brand }}>{c.discount}% OFF</span>
                        </div>
                        <span className="text-xs text-[color:var(--color-mute)]">{c.pensaoCompletaCents ? "meia pensão · por noite · para até 2 pessoas" : "por noite · para até 2 pessoas"}</span>
                        {c.pensaoCompletaCents ? (
                          <p className="mt-1 text-sm font-medium text-[color:var(--color-ink)]">Pensão completa: {centsToBRL(c.pensaoCompletaCents)}<span className="font-normal text-[color:var(--color-mute)]"> / noite</span></p>
                        ) : null}
                        <p className="mt-1 text-xs text-[color:var(--color-mute)]">Cada hóspede extra: +20% a +35% sobre a diária (crianças até 12 anos grátis).</p>
                      </div>
                    ) : c.promoCents || c.priceText ? (
                      <div className="mt-4">
                        <p className="text-xs uppercase tracking-wide text-[color:var(--color-mute)]">
                          Diária a partir de
                          <span className="mt-0.5 block text-xl font-bold normal-case tracking-normal" style={{ color: brand }}>
                            {c.promoCents ? centsToBRL(c.promoCents) : c.priceText} <span className="font-normal text-[color:var(--color-mute)]">/ noite · para até 2 pessoas</span>
                          </span>
                        </p>
                        <p className="mt-1 text-xs text-[color:var(--color-mute)]">Cada hóspede extra: +20% a +35% sobre a diária (crianças até 12 anos grátis).</p>
                      </div>
                    ) : null}
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// ── Sobre o destino ──────────────────────────────────────────────────────────
export function Destination({ data, brand, accent, variant }: { data: CampaignContent["destination"]; brand: string; accent: string; variant?: string }) {
  if (!data.text && !data.images.length) return null;
  return (
    <section className="relative overflow-hidden px-5 py-24">
      <DLeaves className="bob absolute left-2 top-1/4 z-10 hidden size-16 opacity-70 sm:block sm:left-10 sm:size-24" />
      <DShell className="floaty absolute right-6 top-1/2 z-10 hidden size-12 opacity-70 sm:block sm:size-16" />
      <div className="relative mx-auto grid max-w-6xl items-center gap-14 lg:grid-cols-2 lg:gap-20">
        <Reveal delay={0.1} className="order-2 lg:order-1">
          {data.images[0] && (
            variant === "samoa" ? (
              <WavyFrame src={data.images[0]} alt={data.title} accent={accent} flip />
            ) : (
              <div className="relative">
                <span className="pointer-events-none absolute -bottom-5 -left-5 hidden h-full w-full border lg:block" style={{ borderColor: accent }} />
                <div className="relative aspect-[4/5] overflow-hidden rounded-2xl shadow-2xl ring-1 ring-black/5 lg:rounded-none">
                  <Image src={data.images[0]} alt={data.title} fill sizes="(max-width:1024px) 100vw, 50vw" className="object-cover" />
                </div>
              </div>
            )
          )}
        </Reveal>
        <Reveal className="order-1 lg:order-2">
          <div className="mb-4 flex items-center gap-3">
            <span className="h-px w-10" style={{ backgroundColor: accent }} />
            <span className="text-xs font-semibold uppercase tracking-[0.3em]" style={{ color: brand }}>O destino</span>
          </div>
          <h2 className="font-display text-3xl font-semibold leading-tight sm:text-[2.6rem]">{data.title}</h2>
          {data.text && <p className="mt-5 whitespace-pre-line text-lg leading-relaxed text-[color:var(--color-mute)]">{data.text}</p>}
          <div className="mt-7 flex flex-wrap gap-6">
            {data.airportDistance && (
              <div className="flex items-center gap-2 text-[color:var(--color-ink)]">
                <Plane className="size-5" style={{ color: brand }} /> {data.airportDistance}
              </div>
            )}
            {data.centerDistance && (
              <div className="flex items-center gap-2 text-[color:var(--color-ink)]">
                <Building2 className="size-5" style={{ color: brand }} /> {data.centerDistance}
              </div>
            )}
          </div>
          {data.mapEmbed && (
            <div className="mt-6 overflow-hidden rounded-sm">
              <iframe src={data.mapEmbed} title="Mapa" loading="lazy" className="h-64 w-full border-0" referrerPolicy="no-referrer-when-downgrade" />
            </div>
          )}
        </Reveal>
      </div>
    </section>
  );
}

// ── Depoimentos ────────────────────────────────────────────────────────────────
export function Testimonials({ data, brand, accent }: { data: CampaignContent["testimonials"]; brand: string; accent: string }) {
  if (!data.items.length) return null;
  const anyDemo = data.items.some((t) => t.demo);
  return (
    <section className="relative overflow-hidden bg-[color:var(--color-night)] px-5 py-24">
      <DWave className="floaty absolute left-6 top-1/4 hidden h-8 w-12 opacity-70 sm:block sm:h-12 sm:w-20" />
      <DStar className="pulse-soft absolute right-3 top-5 size-11 opacity-85 sm:right-16 sm:top-16 sm:size-16" />
      <DShell className="bob absolute bottom-12 left-1/4 hidden size-12 opacity-70 sm:block" />
      <div className="relative mx-auto max-w-6xl">
        <Reveal>
          <SectionTitle kicker="Avaliações" title={data.title} brand={brand} light />
        </Reveal>
        <TestimonialRotator items={data.items} accent={accent} />
        {anyDemo && <p className="mt-8 text-center text-xs text-white/40">Depoimentos demonstrativos — substituir por avaliações reais no painel.</p>}
      </div>
    </section>
  );
}

// ── FAQ ──────────────────────────────────────────────────────────────────────
export function FaqSection({ data, brand }: { data: CampaignContent["faq"]; brand: string }) {
  if (!data.items.length) return null;
  return (
    <section className="px-5 py-20">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <SectionTitle title={data.title} brand={brand} />
        </Reveal>
        <Faq items={data.items} />
      </div>
    </section>
  );
}

// ── CTA final ────────────────────────────────────────────────────────────────
export function FinalCta({ data, brand, reservarPath, reserveFirst }: { data: CampaignContent["finalCta"]; brand: string; reservarPath?: string; reserveFirst?: boolean }) {
  return (
    <section className="relative overflow-hidden px-5 py-28 text-center">
      {data.bg ? <Image src={data.bg} alt="" fill sizes="100vw" className="object-cover" /> : <div className="absolute inset-0" style={{ backgroundColor: brand }} />}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/55 to-black/60" />
      <DPalm className="sway absolute left-5 top-10 z-10 hidden size-14 opacity-85 sm:block sm:left-16 sm:size-20" />
      <DHibiscus className="pulse-soft absolute bottom-6 right-3 z-10 size-11 opacity-90 sm:right-16 sm:top-1/3 sm:size-16" />
      <DSun className="spin-slow absolute bottom-10 left-1/4 z-10 hidden size-12 opacity-80 sm:block sm:size-16" />
      <Reveal>
        <div className="relative z-10 mx-auto max-w-2xl">
          <h2 className="font-display text-4xl font-bold text-white sm:text-5xl">{data.title}</h2>
          {data.subtitle && <p className="mt-4 text-lg text-white/85">{data.subtitle}</p>}
          <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
            <a href={reserveFirst && reservarPath ? reservarPath : "#form"} className="inline-flex items-center justify-center rounded-full bg-white px-8 py-4 text-base font-semibold shadow-xl transition hover:-translate-y-0.5" style={{ color: brand }}>
              {reserveFirst ? "Reservar agora" : data.ctaLabel}
            </a>
            {reservarPath && !reserveFirst && (
              <a href={reservarPath} className="inline-flex items-center justify-center gap-2 rounded-full border border-white/50 px-7 py-4 text-base font-semibold text-white transition hover:bg-white/10">
                <CalendarDays className="size-5" /> Reservar agora
              </a>
            )}
          </div>
        </div>
      </Reveal>
    </section>
  );
}

// ── Faixa de confiança ────────────────────────────────────────────────────────
export function TrustStrip({ brand, accent }: { brand: string; accent: string }) {
  const items = [
    { icon: MessageCircle, title: "Atendimento personalizado", text: "Receba orientação sobre acomodações e condições de hospedagem." },
    { icon: CalendarDays, title: "Consulta de disponibilidade", text: "Sua solicitação é analisada conforme as datas e a acomodação escolhida." },
    { icon: ShieldCheck, title: "Informações transparentes", text: "Conheça inclusões e condições antes de concluir a contratação." },
    { icon: Lock, title: "Proteção de dados", text: "Seus dados são tratados conforme a Política de Privacidade aplicável." },
  ];
  return (
    <section className="border-y border-[color:var(--color-line)] bg-white px-5 py-14">
      <div className="mx-auto grid max-w-6xl gap-8 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((it) => (
          <Reveal key={it.title}>
            <div className="flex items-start gap-3">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-xl ring-1" style={{ backgroundColor: `${brand}10`, color: brand, borderColor: `${accent}55` }}>
                <it.icon className="size-5" />
              </div>
              <div>
                <p className="font-semibold text-[color:var(--color-ink)]">{it.title}</p>
                <p className="mt-0.5 text-sm text-[color:var(--color-mute)]">{it.text}</p>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

// ── Rodapé ───────────────────────────────────────────────────────────────────
export function Footer({ hotel }: { hotel: HotelInfo }) {
  return (
    <footer className="border-t border-[color:var(--color-line)] bg-white px-5 py-12">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 text-center text-sm text-[color:var(--color-mute)]">
        {hotel.logoUrl ? (
          <Image src={hotel.logoUrl} alt={hotel.name} width={140} height={46} className="h-10 w-auto object-contain" />
        ) : (
          <span className="font-display text-lg font-semibold text-[color:var(--color-ink)]">{hotel.name}</span>
        )}
        <div className="flex flex-wrap items-center justify-center gap-4">
          {hotel.whatsapp && <a href={`https://wa.me/${hotel.whatsapp.replace(/\D/g, "")}`} className="hover:underline">WhatsApp</a>}
          {hotel.email && <a href={`mailto:${hotel.email}`} className="hover:underline">{hotel.email}</a>}
          {hotel.instagram && <a href={hotel.instagram} className="hover:underline">Instagram</a>}
          {hotel.facebook && <a href={hotel.facebook} className="hover:underline">Facebook</a>}
          <Link href="/privacidade" className="hover:underline">Política de Privacidade</Link>
        </div>
        <p>© {new Date().getFullYear()} {hotel.name}. Todos os direitos reservados.</p>
      </div>
    </footer>
  );
}
