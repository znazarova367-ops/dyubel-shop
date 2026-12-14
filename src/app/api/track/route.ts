import { NextResponse } from "next/server";
import { createHash } from "crypto";
import { classifySource, record, tashkentDay } from "@/lib/stats";
import { SITE_URL } from "@/lib/config";

export const runtime = "nodejs";

const BOT = /bot|crawl|spider|slurp|preview|lighthouse|headless|uptimerobot|monitor|curl|wget|python|axios/i;

/** Sahifa ko'rishni qayd qiladi (sendBeacon). Hech qachon xato qaytarmaydi. */
export async function POST(req: Request) {
  try {
    const ua = req.headers.get("user-agent") || "";
    if (!ua || BOT.test(ua)) return new NextResponse(null, { status: 204 });
    const b = JSON.parse((await req.text()).slice(0, 2000) || "{}") as { p?: string; r?: string; v?: string; n?: boolean; utm?: string };
    const p = String(b.p || "").split("?")[0].slice(0, 120);
    if (!/^\/(uz|ru)(\/|$)/.test(p)) return new NextResponse(null, { status: 204 });
    const vid = String(b.v || "").slice(0, 64);
    if (vid.length < 8) return new NextResponse(null, { status: 204 });
    let siteHost = "";
    try {
      siteHost = new URL(SITE_URL).hostname.replace(/^www\./, "");
    } catch {}
    const reqHost = (req.headers.get("host") || "").replace(/^www\./, "").split(":")[0];
    const host = reqHost || siteHost;
    record({
      day: tashkentDay(),
      path: p.replace(/\/product\/[^/]+$/, (m) => m),
      source: b.n ? classifySource(String(b.r || ""), String(b.utm || ""), host) : null,
      device: /mobile|android|iphone|ipad/i.test(ua) ? "mobile" : "desktop",
      visitor: createHash("sha256").update(vid).digest("base64url").slice(0, 10),
    });
  } catch {
    /* statistika hech qachon saytni buzmasligi kerak */
  }
  return new NextResponse(null, { status: 204 });
}
