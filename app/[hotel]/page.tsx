import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/app/lib/db";
import LandingPage, { generateMetadata as campaignMetadata } from "./[campaign]/page";

export const dynamic = "force-dynamic";

// URL limpa do resort: /nannai-muroalto renderiza a campanha publicada mais recente do hotel.
// Reaproveita a página /[hotel]/[campaign] (sem duplicar nada).
async function primaryCampaignSlug(hotelSlug: string): Promise<string | null> {
  const c = await db.campaign
    .findFirst({ where: { hotel: { slug: hotelSlug }, status: "PUBLISHED" }, orderBy: { createdAt: "desc" }, select: { slug: true } })
    .catch(() => null);
  return c?.slug ?? null;
}

export async function generateMetadata({ params }: { params: Promise<{ hotel: string }> }): Promise<Metadata> {
  const { hotel } = await params;
  const campaign = await primaryCampaignSlug(hotel);
  if (!campaign) return { title: "Resort não encontrado" };
  return campaignMetadata({ params: Promise.resolve({ hotel, campaign }) });
}

export default async function HotelPage({ params }: { params: Promise<{ hotel: string }> }) {
  const { hotel } = await params;
  const campaign = await primaryCampaignSlug(hotel);
  if (!campaign) notFound();
  return LandingPage({ params: Promise.resolve({ hotel, campaign }), searchParams: Promise.resolve({}) });
}
