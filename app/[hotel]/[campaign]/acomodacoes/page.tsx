import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { db } from "@/app/lib/db";
import { normalizeContent, normalizeReservation } from "@/app/lib/content";
import { listActiveRooms } from "@/app/server/reservations";
import { applyDiscount, discountPercent } from "@/app/lib/reservation";
import type { RoomDTO } from "../reservar/ReservaFlow";
import * as S from "../sections";

export const dynamic = "force-dynamic";

type Params = { hotel: string; campaign: string };

export const metadata: Metadata = { robots: { index: true, follow: true } };

export default async function AcomodacoesPage({ params }: { params: Promise<Params> }) {
  const { hotel, campaign } = await params;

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

  return (
    <main className="min-h-screen bg-[color:var(--color-sand)] text-[color:var(--color-ink)]" style={{ ["--color-brand" as string]: brand }}>
      <header className="sticky top-11 z-30 border-b border-[color:var(--color-line)] bg-white/90 backdrop-blur">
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

      <S.Accommodations data={content.accommodations} brand={brand} rooms={roomDTOs} />

      <div className="bg-[color:var(--color-sand)]/85 px-5 pb-20 text-center">
        <Link href={`/${hotel}/${campaign}/reservar`} className="inline-flex items-center gap-2 rounded-full px-8 py-4 text-base font-semibold text-white shadow-lg transition hover:brightness-110" style={{ backgroundColor: brand }}>
          Reservar agora →
        </Link>
      </div>
    </main>
  );
}
