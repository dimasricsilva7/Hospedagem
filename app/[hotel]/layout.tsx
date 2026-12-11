import { db } from "@/app/lib/db";
import { normalizeReservation } from "@/app/lib/content";
import { whatsappUrl } from "@/app/lib/reservation";
import { WhatsAppFloat } from "@/app/components/WhatsAppFloat";
import { WhatsAppTopBar } from "@/app/components/WhatsAppTopBar";
import { MetaPixel } from "@/app/components/MetaPixel";
import { SiteTracker } from "@/app/components/SiteTracker";

export const dynamic = "force-dynamic";

// Mensagem fixa do balão flutuante (contato direto, sem reserva no site).
const FLOAT_MSG = "Olá! Quero saber mais informações sobre como realizar minha reserva";

// Envolve TODAS as páginas do resort: a URL limpa /[hotel] (raiz) E /[hotel]/[campaign] + sub-páginas
// (acomodacoes, reservar). Por isso o balão fica no nível [hotel], não em [hotel]/[campaign].
export default async function HotelLayout({ children, params }: { children: React.ReactNode; params: Promise<{ hotel: string }> }) {
  const { hotel } = await params;
  const h = await db.hotel
    .findFirst({
      where: { slug: hotel },
      select: { whatsapp: true, campaigns: { where: { status: "PUBLISHED" }, orderBy: { createdAt: "desc" }, take: 1, select: { reservationConfig: true } } },
    })
    .catch(() => null);
  const cfgWa = h?.campaigns[0] ? normalizeReservation(h.campaigns[0].reservationConfig).whatsapp : "";
  const number = (cfgWa || h?.whatsapp || "").trim();
  return (
    <>
      <MetaPixel />
      <SiteTracker hotel={hotel} />
      {number && <WhatsAppTopBar href={whatsappUrl(number, FLOAT_MSG)} />}
      {children}
      {number && <WhatsAppFloat href={whatsappUrl(number, FLOAT_MSG)} />}
    </>
  );
}
