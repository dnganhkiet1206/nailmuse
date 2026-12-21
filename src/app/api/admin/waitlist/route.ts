import { NextResponse } from "next/server";
import { adminTokenMatches } from "@/lib/adminAuth";
import { listWaitlist } from "@/lib/db";

export const dynamic = "force-dynamic";

/** Waitlist export for inviting trial salons in order. Token required. */
export function GET(req: Request) {
  if (!adminTokenMatches(req.headers.get("x-health-token"))) {
    return NextResponse.json(
      { error: "unauthorized", message: "Not found." },
      { status: 404, headers: { "Cache-Control": "no-store" } },
    );
  }
  const rows = listWaitlist();
  const csv = [
    "email,salon_name,city,created_at",
    ...rows.map((r) =>
      [r.email, r.salonName, r.city, r.createdAt]
        .map((v) => `"${v.replace(/"/g, '""')}"`)
        .join(","),
    ),
  ].join("\n");
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="polisha-waitlist.csv"',
      "Cache-Control": "no-store",
    },
  });
}
