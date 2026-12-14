import { NextResponse } from "next/server";
import { SITE_URL } from "@/lib/config";

/** Qisqa havola: /ig → /uz?utm_source=instagram (statistikada manba ko'rinadi) */
export function GET() {
  const url = new URL("/uz?utm_source=instagram", SITE_URL);
  return NextResponse.redirect(url, 307);
}
