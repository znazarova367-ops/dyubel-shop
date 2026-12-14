import { NextResponse } from "next/server";
import { clickPrepare } from "@/lib/click";

export const runtime = "nodejs";

export async function POST(req: Request) {
  return NextResponse.json(await clickPrepare(req));
}
