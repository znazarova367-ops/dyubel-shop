import { NextResponse } from "next/server";
import { ADMIN_COOKIE, adminPassword, checkPassword, createSessionToken } from "@/lib/auth";
import { allow } from "@/lib/rateLimit";
import { str } from "@/lib/validate";

export const runtime = "nodejs";

export async function POST(req: Request) {
  if (!allow(req, "login", 10, 15 * 60 * 1000)) {
    return NextResponse.json({ error: "Juda ko‘p urinish. 15 daqiqadan so‘ng qayta urinib ko‘ring." }, { status: 429 });
  }
  if (!adminPassword()) {
    return NextResponse.json({ error: "Serverda ADMIN_PASSWORD sozlanmagan (.env faylini tekshiring)." }, { status: 500 });
  }
  let password = "";
  try {
    const body = await req.json();
    password = str(body.password, 200);
  } catch {
    /* empty */
  }
  if (!checkPassword(password)) {
    return NextResponse.json({ error: "Parol noto‘g‘ri" }, { status: 401 });
  }
  const { token, maxAge } = createSessionToken();
  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  });
  return res;
}
