import { NextResponse } from "next/server";
import { SITE_URL } from "@/lib/config";

/** Qisqa havola: /yt → /uz?utm_source=youtube (statistikada manba ko'rinadi) */
export function GET() {
  const url = new URL("/uz?utm_source=youtube", SITE_URL);
  return NextResponse.redirect(url, 307);
}
