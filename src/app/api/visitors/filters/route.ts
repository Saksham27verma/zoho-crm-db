import { NextResponse } from "next/server";
import { createServiceRoleClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const supabase = createServiceRoleClient();
  const table = process.env.VISITORS_TABLE ?? "visitors";

  // 6000 rows is fine to scan for distinct values when selecting only a few columns.
  const res = await supabase
    .from(table)
    .select("Center,Visitor_Owner,Visit_Reason,Reference,Hearing_aid_status")
    .limit(10000);

  if (res.error) {
    return NextResponse.json(
      { ok: false, error: res.error.message },
      { status: 500 },
    );
  }

  const centers = new Set<string>();
  const owners = new Set<string>();
  const reasons = new Set<string>();
  const references = new Set<string>();
  const statuses = new Set<string>();

  for (const row of res.data ?? []) {
    const c = (row as any).Center;
    const o = (row as any).Visitor_Owner;
    const r = (row as any).Visit_Reason;
    const ref = (row as any).Reference;
    const s = (row as any).Hearing_aid_status;
    if (typeof c === "string" && c.trim()) centers.add(c.trim());
    if (typeof o === "string" && o.trim()) owners.add(o.trim());
    if (typeof r === "string" && r.trim()) reasons.add(r.trim());
    if (typeof ref === "string" && ref.trim()) references.add(ref.trim());
    if (typeof s === "string" && s.trim()) statuses.add(s.trim());
  }

  const sort = (a: string, b: string) => a.localeCompare(b);

  return NextResponse.json({
    ok: true,
    centers: ["All", ...Array.from(centers).sort(sort)],
    owners: ["All", ...Array.from(owners).sort(sort)],
    reasons: ["All", ...Array.from(reasons).sort(sort)],
    references: ["All", ...Array.from(references).sort(sort)],
    statuses: ["All", ...Array.from(statuses).sort(sort)],
  });
}

