import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { trackSchema } from "@/app/lib/validators";
import { db } from "@/app/lib/db";
import { rateLimit } from "@/app/server/ratelimit";
import { hashIp } from "@/app/lib/crypto";

export const runtime = "nodejs";

// Recebe eventos de navegação first-party do SiteTracker (sendBeacon). Sem dados pessoais.
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = trackSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ ok: false }, { status: 400 });

  // Rate limit por IP: pageviews + cliques são frequentes, mas contém abuso. 150 eventos / 10 min.
  const h = await headers();
  const key = hashIp(h.get("x-forwarded-for")?.split(",")[0]?.trim()) ?? "unknown";
  if (await rateLimit(`track:${key}`, 150, 10 * 60_000)) {
    return NextResponse.json({ ok: false }, { status: 429 });
  }

  await db.trackEvent.create({ data: parsed.data }).catch(() => {});
  return NextResponse.json({ ok: true });
}
