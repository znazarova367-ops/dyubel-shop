import { NextResponse } from "next/server";
import { clickComplete } from "@/lib/click";

export const runtime = "nodejs";

export async function POST(req: Request) {
  return NextResponse.json(await clickComplete(req));
}
