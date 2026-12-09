import { db } from "@/app/lib/db";
import { normalizeReservation } from "@/app/lib/content";
import { whatsappUrl } from "@/app/lib/reservation";
import { WhatsAppFloat } from "@/app/components/WhatsAppFloat";

export const dynamic = "force-dynamic";

// Mensagem fixa do balão flutuante (contato direto, sem reserva no site).
const FLOAT_MSG = "Olá! Quero saber mais informações sobre como realizar minha reserva";

// Envolve TODAS as páginas do resort (landing, /acomodacoes, /reservar) com o balão de WhatsApp.
export default async function ResortLayout({ children, params }: { children: React.ReactNode; params: Promise<{ hotel: string; campaign: string }> }) {
  const { hotel, campaign } = await params;
  const c = await db.campaign
    .findFirst({ where: { slug: campaign, hotel: { slug: hotel } }, select: { reservationConfig: true, hotel: { select: { whatsapp: true } } } })
    .catch(() => null);
  const number = (c ? normalizeReservation(c.reservationConfig).whatsapp || c.hotel.whatsapp || "" : "").trim();
  return (
    <>
      {children}
      {number && <WhatsAppFloat href={whatsappUrl(number, FLOAT_MSG)} />}
    </>
  );
}
