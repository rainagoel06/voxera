import { NextResponse } from "next/server";
import { getUser } from "@/lib/session";
import { clearAllAnalyses } from "@/lib/db";

export async function DELETE() {
  const u = await getUser();
  if (!u) return NextResponse.json({ error: "Session expired." }, { status: 401 });
  const count = clearAllAnalyses(u.id);
  return NextResponse.json({ ok: true, count });
}
