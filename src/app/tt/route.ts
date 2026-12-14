import { NextResponse } from "next/server";
import { SITE_URL } from "@/lib/config";

/** Qisqa havola: /tt → /uz?utm_source=tiktok (statistikada manba ko'rinadi) */
export function GET() {
  const url = new URL("/uz?utm_source=tiktok", SITE_URL);
  return NextResponse.redirect(url, 307);
}
