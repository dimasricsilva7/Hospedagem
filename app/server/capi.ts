import "server-only";
import crypto from "crypto";
import { META_PIXEL_ID } from "@/app/lib/meta";

// Meta Conversions API (server-side). Envia o evento "Lead" direto do servidor → não é bloqueado por
// adblock/iOS como o pixel do navegador. NO-OP se META_CAPI_TOKEN não estiver nas env vars (seguro).
// Dedupe com o pixel do navegador pelo mesmo event_id. O token é SEGREDO — fica só na env, nunca no código.

const GRAPH = "https://graph.facebook.com/v21.0";

// SHA-256 minúsculo/sem espaços, como a Meta exige para e-mail/telefone. Telefone só dígitos.
const sha256 = (v: string) => crypto.createHash("sha256").update(v).digest("hex");
const normEmail = (e?: string) => (e ? sha256(e.trim().toLowerCase()) : undefined);
const normPhone = (p?: string) => {
  const d = (p || "").replace(/\D/g, "");
  return d ? sha256(d) : undefined;
};

export async function sendLeadCapi(args: {
  eventId: string;
  eventSourceUrl?: string;
  clientIp?: string;
  userAgent?: string;
  email?: string;
  phone?: string;
  fbp?: string;
  fbc?: string;
  value?: number;
}): Promise<void> {
  const token = process.env.META_CAPI_TOKEN;
  if (!token || !args.eventId) return;

  const user_data: Record<string, unknown> = {};
  const em = normEmail(args.email);
  const ph = normPhone(args.phone);
  if (em) user_data.em = [em];
  if (ph) user_data.ph = [ph];
  if (args.clientIp) user_data.client_ip_address = args.clientIp;
  if (args.userAgent) user_data.client_user_agent = args.userAgent;
  if (args.fbp) user_data.fbp = args.fbp;
  if (args.fbc) user_data.fbc = args.fbc;

  const body = {
    data: [
      {
        event_name: "Lead",
        event_time: Math.floor(Date.now() / 1000),
        event_id: args.eventId,
        action_source: "website",
        ...(args.eventSourceUrl ? { event_source_url: args.eventSourceUrl } : {}),
        user_data,
        ...(args.value ? { custom_data: { currency: "BRL", value: args.value } } : {}),
      },
    ],
  };

  try {
    const res = await fetch(`${GRAPH}/${META_PIXEL_ID}/events?access_token=${encodeURIComponent(token)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) console.error("CAPI Lead falhou:", res.status, await res.text().catch(() => ""));
  } catch (e) {
    console.error("CAPI Lead erro:", e);
  }
}
