import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/app/lib/db";
import { getSession } from "@/app/server/auth";
import { normalizeContent, normalizeForm, normalizeTracking, normalizeReservation, type SectionKey } from "@/app/lib/content";
import { Tracking } from "@/app/components/Tracking";
import { VideoSection } from "@/app/components/VideoSection";
import { listActiveRooms } from "@/app/server/reservations";
import { applyDiscount, discountPercent, OFFER_NIGHTS, whatsappUrl } from "@/app/lib/reservation";
import Link from "next/link";
import { type RoomDTO } from "./reservar/ReservaFlow";
import * as S from "./sections";

export const dynamic = "force-dynamic";

type Params = { hotel: string; campaign: string };

async function load(hotelSlug: string, campaignSlug: string, allowDraft: boolean) {
  const campaign = await db.campaign
    .findFirst({ where: { slug: campaignSlug, hotel: { slug: hotelSlug } }, include: { hotel: true } })
    .catch(() => null);
  if (!campaign) return null;
  if (campaign.status !== "PUBLISHED" && !allowDraft) return null;
  return campaign;
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { hotel, campaign } = await params;
  const c = await load(hotel, campaign, false);
  if (!c) return { title: "Campanha não encontrada" };
  const content = normalizeContent(c.content);
  const title = `${content.hero.title} — ${c.hotel.name}`;
  const description = content.hero.subtitle || c.hotel.description || `Campanha ${c.name} do ${c.hotel.name}.`;
  const image = content.hero.bgDesktop || content.finalCta.bg || c.hotel.logoUrl || undefined;
  return {
    title,
    description,
    robots: { index: true, follow: true },
    alternates: { canonical: `/${hotel}/${campaign}` },
    openGraph: { title, description, type: "website", images: image ? [image] : undefined },
    twitter: { card: "summary_large_image", title, description, images: image ? [image] : undefined },
  };
}

export default async function LandingPage({ params, searchParams }: { params: Promise<Params>; searchParams: Promise<{ preview?: string }> }) {
  const { hotel, campaign } = await params;
  const { preview } = await searchParams;

  // Preview: admin autenticado pode ver rascunho/agendada antes de publicar.
  const admin = preview ? await getSession() : null;
  const c = await load(hotel, campaign, Boolean(admin));
  if (!c) notFound();

  const content = normalizeContent(c.content);
  const form = normalizeForm(c.formConfig);
  const tracking = normalizeTracking(c.trackingConfig);
  const brand = content.theme.brand;
  const accent = content.theme.accent;
  const trust = content.benefits.items.map((b) => b.title).filter(Boolean).slice(0, 4);
  const hotelInfo: S.HotelInfo = c.hotel;

  const visible = (k: SectionKey) => content.order.includes(k) && !content.hidden.includes(k);
  const showCountdown = visible("countdown") && Boolean(content.countdown.endsAt);

  // Reserva na página própria /reservar. WhatsApp pode ainda não estar cadastrado — o envio final avisa
  // amigavelmente até o número ser configurado; o layout de reserva não depende disso.
  const cfg = normalizeReservation(c.reservationConfig);
  const rooms = await listActiveRooms(c.hotelId).catch(() => []);
  const pcDelta = cfg.pensaoCompletaDeltaCents; // >0 = resort oferece opção de pensão completa (Samoa)
  const roomDTOs: RoomDTO[] = rooms.map((r) => {
    const promo = applyDiscount(r.priceOriginalCents, r.pricePromoCents, cfg.discountPercent);
    return {
      id: r.id,
      name: r.name,
      description: r.description || "",
      mainImage: r.mainImage || "",
      images: Array.isArray(r.images) ? (r.images as string[]) : [],
      amenities: Array.isArray(r.amenities) ? (r.amenities as string[]) : [],
      beds: r.beds || "",
      maxAdults: r.maxAdults,
      maxChildren: r.maxChildren,
      priceOriginalCents: r.priceOriginalCents,
      pricePromoCents: promo,
      discountPercent: discountPercent(r.priceOriginalCents, promo),
      badgeCount: r.badgeCount ?? null,
      pensaoCompletaCents: pcDelta > 0 ? promo + pcDelta : undefined,
    };
  });
  const canReserve = cfg.enabled && roomDTOs.length > 0;

  // CTA de WhatsApp (logo no início): usa o número da campanha ou do hotel.
  const waNumber = (cfg.whatsapp || c.hotel.whatsapp || "").trim();
  const waHref = waNumber ? whatsappUrl(waNumber, `Olá! Quero reservar no ${c.hotel.name}. Pode me ajudar com as datas e os valores?`) : "";

  // Oferta em destaque: pacote 5 dias / 4 noites, 50% OFF sobre o valor "de" do quarto mais barato.
  const cheapest = canReserve ? roomDTOs.reduce((m, r) => (r.priceOriginalCents < m.priceOriginalCents ? r : m)) : null;
  const offerDiscount = cfg.offerDiscountPercent;
  const offerPerNight = cheapest ? Math.round((cheapest.priceOriginalCents * (100 - offerDiscount)) / 100) : 0;
  // Imagem própria por resort (galeria/quarto), diferente da foto do hero.
  const offerImg = content.gallery.images[0]?.url || content.about.images[0] || cheapest?.mainImage || content.destination.images[0] || content.offerBg || content.hero.bgDesktop;
  // O "% OFF" do hero acompanha o desconto da oferta configurado no admin.
  const heroData = cheapest
    ? { ...content.hero, offer: content.hero.offer?.replace(/\d{1,3}\s*%\s*OFF/i, `${offerDiscount}% OFF`) }
    : content.hero;

  const reservarFull = `/${hotel}/${campaign}/reservar`;
  const acomodacoesFull = `/${hotel}/${campaign}/acomodacoes`;
  const reserveHref = reservarFull; // todos os CTAs levam à página própria de reserva

  // Card "Acomodações" com imagem de fundo de um quarto → página com todas as acomodações, valores e descontos.
  const acoBg = roomDTOs[0]?.mainImage || content.hero.bgDesktop || content.finalCta.bg || "";
  const acomodacoesCard = (
    <section key="acoCard" className="bg-[color:var(--color-sand)]/85 px-5 py-20">
      <Link href={acomodacoesFull} className="group mx-auto block max-w-6xl overflow-hidden rounded-3xl shadow-xl ring-1 ring-black/10">
        <div className="relative flex min-h-[320px] items-center justify-center bg-cover bg-center px-6 py-20 text-center sm:min-h-[380px]" style={{ backgroundImage: acoBg ? `url("${acoBg}")` : undefined, backgroundColor: brand }}>
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/45 to-black/50 transition group-hover:from-black/85" />
          <div className="relative z-10 text-white">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-white/80">O resort</p>
            <h2 className="mt-2 font-display text-4xl font-semibold sm:text-5xl">Acomodações</h2>
            <p className="mx-auto mt-3 max-w-md text-white/85">Veja todas as acomodações, com valores e descontos, para as datas da sua reserva.</p>
            <span className="mt-6 inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-base font-semibold text-black shadow-lg transition group-hover:brightness-110" style={{ backgroundColor: accent }}>
              Ver acomodações →
            </span>
          </div>
        </div>
      </Link>
    </section>
  );

  const render = (k: SectionKey) => {
    switch (k) {
      case "promo":
        return null; // renderizada no topo, fora do fluxo
      case "countdown":
        return null; // consumida pelo hero
      case "hero":
        return [
          <S.Hero key="hero" data={heroData} countdown={content.countdown} showCountdown={showCountdown} hotel={hotelInfo} accent={accent} trust={trust} reservarPath={reserveHref} reserveFirst={canReserve} variant={content.theme.variant} />,
          waHref ? <S.WhatsAppCta key="waCta" brand={brand} accent={accent} href={waHref} /> : null,
          content.theme.variant === "samoa" ? (
            <S.Seals
              key="seals"
              brand={brand}
              items={[
                { src: "/assets/resorts/samoa/selo-wta-2026.webp", title: "Melhor Resort do Brasil", subtitle: "World Travel Awards 2026" },
                { src: "/assets/resorts/samoa/selo-travelers-choice-2026.webp", title: "Travelers' Choice 2026", subtitle: "TripAdvisor" },
              ]}
            />
          ) : null,
          <S.TrustBadges key="badges" brand={brand} allInclusive={content.allInclusive} />,
          <S.UrgencyBand key="urgency" brand={brand} accent={accent} reservarPath={reserveHref} reserveFirst={canReserve} image={content.offerBg} />,
        ];
      case "form":
        return canReserve ? null : <S.FormSection key={k} form={form} campaignId={c.id} brand={brand} hero={content.hero} reservarPath={reservarFull} />;
      case "benefits":
        return [
          <S.Benefits key={k} data={content.benefits} accent={accent} variant={content.theme.variant} />,
          cheapest ? (
            <S.OfferHighlight
              key="offer"
              brand={brand}
              accent={accent}
              reservarPath={reserveHref}
              image={offerImg}
              perNightCents={offerPerNight}
              totalPromoCents={offerPerNight * OFFER_NIGHTS}
              totalOriginalCents={cheapest.priceOriginalCents * OFFER_NIGHTS}
              discount={offerDiscount}
              nights={OFFER_NIGHTS}
              variant={content.theme.variant}
            />
          ) : null,
        ];
      case "about":
        return <S.About key={k} data={content.about} brand={brand} accent={accent} variant={content.theme.variant} />;
      case "gallery":
        return <S.GallerySection key={k} data={content.gallery} brand={brand} />;
      case "accommodations":
        // Reserva ativa: home mostra só o card "Acomodações" (grade completa fica na página /acomodacoes).
        return canReserve ? acomodacoesCard : <S.Accommodations key={k} data={content.accommodations} brand={brand} rooms={roomDTOs} />;
      case "destination":
        return <S.Destination key={k} data={content.destination} brand={brand} accent={accent} variant={content.theme.variant} />;
      case "testimonials":
        return <S.Testimonials key={k} data={content.testimonials} brand={brand} accent={accent} />;
      case "faq":
        return <S.FaqSection key={k} data={content.faq} brand={brand} />;
      case "finalCta":
        return <S.FinalCta key={k} data={content.finalCta} brand={brand} reservarPath={reserveHref} reserveFirst={canReserve} />;
    }
  };

  return (
    <main style={{ ["--color-brand" as string]: brand }}>
      {admin && (
        <div className="bg-amber-500 px-4 py-2 text-center text-sm font-medium text-black">
          Pré-visualização — campanha “{c.name}” ({c.status}). Esta barra não aparece para visitantes.
        </div>
      )}
      {visible("promo") && <S.PromoBar data={canReserve ? { ...content.promo, ctaHref: reserveHref } : content.promo} brand={brand} />}
      {content.order.map((k) => render(k))}
      <VideoSection videos={content.videos} brand={brand} />
      <S.TrustStrip brand={brand} accent={accent} />
      <S.Footer hotel={hotelInfo} />
      <Tracking tracking={tracking} />
    </main>
  );
}
