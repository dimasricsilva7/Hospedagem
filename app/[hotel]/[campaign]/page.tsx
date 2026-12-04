import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/app/lib/db";
import { getSession } from "@/app/server/auth";
import { normalizeContent, normalizeForm, normalizeTracking, normalizeReservation, type SectionKey } from "@/app/lib/content";
import { Tracking } from "@/app/components/Tracking";
import { VideoSection } from "@/app/components/VideoSection";
import { listActiveRooms } from "@/app/server/reservations";
import { applyDiscount, discountPercent } from "@/app/lib/reservation";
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

  // Reserva rápida embutida na landing (mesmo fluxo da página /reservar).
  const cfg = normalizeReservation(c.reservationConfig);
  const whatsappSet = Boolean((cfg.whatsapp || c.hotel.whatsapp || "").trim());
  const rooms = await listActiveRooms(c.hotelId).catch(() => []);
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
    };
  });
  const canReserve = cfg.enabled && whatsappSet && roomDTOs.length > 0;
  const reservarFull = `/${hotel}/${campaign}/reservar`;
  const acomodacoesFull = `/${hotel}/${campaign}/acomodacoes`;
  const reserveHref = reservarFull; // todos os CTAs levam à página própria de reserva

  // Card "Acomodações" → página com todas as acomodações, valores e descontos.
  const acomodacoesCard = (
    <div key="acoCard" className="bg-[color:var(--color-sand)]/85 px-5 pb-20 text-center">
      <Link href={acomodacoesFull} className="inline-flex items-center gap-2 rounded-full px-8 py-4 text-base font-semibold text-white shadow-lg transition hover:brightness-110" style={{ backgroundColor: brand }}>
        Ver todas as acomodações e valores →
      </Link>
    </div>
  );

  const render = (k: SectionKey) => {
    switch (k) {
      case "promo":
        return null; // renderizada no topo, fora do fluxo
      case "countdown":
        return null; // consumida pelo hero
      case "hero":
        return [
          <S.Hero key="hero" data={content.hero} countdown={content.countdown} showCountdown={showCountdown} hotel={hotelInfo} accent={accent} trust={trust} reservarPath={reserveHref} reserveFirst={canReserve} variant={content.theme.variant} />,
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
          <S.TrustBadges key="badges" brand={brand} />,
          <S.UrgencyBand key="urgency" brand={brand} accent={accent} reservarPath={reserveHref} reserveFirst={canReserve} image={content.offerBg} />,
        ];
      case "form":
        return canReserve ? null : <S.FormSection key={k} form={form} campaignId={c.id} brand={brand} hero={content.hero} reservarPath={reservarFull} />;
      case "benefits":
        return <S.Benefits key={k} data={content.benefits} accent={accent} variant={content.theme.variant} />;
      case "about":
        return <S.About key={k} data={content.about} brand={brand} accent={accent} variant={content.theme.variant} />;
      case "gallery":
        return <S.GallerySection key={k} data={content.gallery} brand={brand} />;
      case "accommodations":
        return [<S.Accommodations key={k} data={content.accommodations} brand={brand} rooms={roomDTOs} />, canReserve ? acomodacoesCard : null];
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
