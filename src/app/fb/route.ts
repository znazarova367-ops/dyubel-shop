import { NextResponse } from "next/server";
import { SITE_URL } from "@/lib/config";

/** Qisqa havola: /fb → /uz?utm_source=facebook (statistikada manba ko'rinadi) */
export function GET() {
  const url = new URL("/uz?utm_source=facebook", SITE_URL);
  return NextResponse.redirect(url, 307);
}
