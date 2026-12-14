import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { db } from "@/app/lib/db";
import { normalizeContent, normalizeReservation } from "@/app/lib/content";
import { listActiveRooms } from "@/app/server/reservations";
import { applyDiscount, discountPercent } from "@/app/lib/reservation";
import { ReservaFlow, type RoomDTO } from "./ReservaFlow";

export const dynamic = "force-dynamic";

type Params = { hotel: string; campaign: string };

export const metadata: Metadata = { robots: { index: false, follow: true } }; // etapa de funil: não indexar

export default async function ReservarPage({
  params,
  searchParams,
}: {
  params: Promise<Params>;
  searchParams: Promise<{ lead?: string }>;
}) {
  const { hotel, campaign } = await params;
  const { lead: leadId } = await searchParams;

  const c = await db.campaign
    .findFirst({ where: { slug: campaign, hotel: { slug: hotel } }, include: { hotel: true } })
    .catch(() => null);
  if (!c || c.status !== "PUBLISHED") notFound();

  const cfg = normalizeReservation(c.reservationConfig);
  const content = normalizeContent(c.content);
  const brand = content.theme.brand;
  const samoaBoard = content.theme.variant === "samoa"; // meia + pensão completa (+R$360/noite)

  const rooms = await listActiveRooms(c.hotelId);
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
      pensaoCompletaCents: cfg.pensaoCompletaDeltaCents > 0 ? promo + cfg.pensaoCompletaDeltaCents : undefined,
    };
  });

  const lead = leadId
    ? await db.lead.findUnique({ where: { id: leadId }, select: { id: true, name: true, phone: true, email: true } }).catch(() => null)
    : null;

  const canReserve = cfg.enabled && roomDTOs.length > 0;

  return (
    <main className="min-h-screen bg-[color:var(--color-sand)] text-[color:var(--color-ink)]" style={{ ["--color-brand" as string]: brand }}>
      <header className="sticky top-0 z-30 border-b border-[color:var(--color-line)] bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5">
          <Link href={`/${hotel}/${campaign}`} className="text-sm text-[color:var(--color-mute)] transition hover:text-[color:var(--color-ink)]">
            ← Voltar
          </Link>
          {c.hotel.logoUrl ? (
            samoaBoard ? (
              <span className="inline-flex items-center rounded-lg px-2.5 py-1.5" style={{ backgroundColor: brand }}>
                <Image src={c.hotel.logoUrl} alt={c.hotel.name} width={160} height={40} className="h-7 w-auto object-contain" />
              </span>
            ) : (
              <Image src={c.hotel.logoUrl} alt={c.hotel.name} width={160} height={44} className="h-9 w-auto object-contain" />
            )
          ) : (
            <span className="font-display text-base font-semibold tracking-tight">{c.hotel.name}</span>
          )}
        </div>
      </header>

      {!canReserve ? (
        <div className="mx-auto max-w-2xl px-4 py-24 text-center">
          <h1 className="font-display text-3xl font-semibold">Reservas indisponíveis</h1>
          <p className="mt-3 text-[color:var(--color-mute)]">
            {roomDTOs.length === 0
              ? "As acomodações desta campanha ainda não foram configuradas."
              : "O canal de reservas está temporariamente indisponível."}
          </p>
          <Link href={`/${hotel}/${campaign}`} className="mt-8 inline-block rounded-full px-6 py-3 font-semibold text-white" style={{ backgroundColor: brand }}>
            Voltar
          </Link>
        </div>
      ) : (
        <ReservaFlow
          brand={brand}
          hotelName={c.hotel.name}
          campaignId={c.id}
          campaignName={c.name}
          rooms={roomDTOs}
          config={{
            checkInMin: cfg.checkInMin,
            checkInMax: cfg.checkInMax,
            checkOutMax: cfg.checkOutMax,
            checkOutDefault: cfg.checkOutDefault,
            timeStepMin: cfg.timeStepMin,
            minNights: cfg.minNights,
            maxNights: cfg.maxNights,
            maxGuests: cfg.maxGuests,
            buttonLabel: cfg.buttonLabel,
            rules: cfg.rules,
            offerDiscountPercent: cfg.offerDiscountPercent,
          }}
          lead={lead ? { id: lead.id, name: lead.name, phone: lead.phone || "", email: lead.email || "" } : null}
          allInclusive={content.allInclusive}
        />
      )}
    </main>
  );
}
