import type { Metadata } from "next";
import { db } from "@/app/lib/db";
import { GeradorPdf, type Prefill } from "./GeradorPdf";

// Página pública e independente (não exige login). Gera um documento manual; não acessa reservas do banco.
export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Gerador de PDF", robots: { index: false, follow: false } };

export default async function GeradorPdfPage() {
  const hotel = await db.hotel
    .findFirst({ where: { isActive: true }, orderBy: { createdAt: "asc" }, select: { name: true, city: true, whatsapp: true, email: true, logoUrl: true } })
    .catch(() => null);
  const prefill: Prefill = {
    hotelName: hotel?.name ?? "",
    hotelCity: hotel?.city ?? "",
    hotelWhatsapp: hotel?.whatsapp ?? "",
    hotelEmail: hotel?.email ?? "",
    hotelLogoUrl: hotel?.logoUrl ?? "",
  };
  return <GeradorPdf prefill={prefill} />;
}
