import { NextResponse } from "next/server";
import { createServiceRoleClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const supabase = createServiceRoleClient();
  const table = process.env.VISITORS_TABLE ?? "visitors";

  const one = await supabase.from(table).select("*").limit(1);
  const firstRow = one.data?.[0] ?? null;
  const keys = firstRow ? Object.keys(firstRow) : [];

  const recordId =
    (firstRow as any)?.Record_Id ??
    (firstRow as any)?.record_id ??
    (firstRow as any)?.id ??
    null;

  const eqRecordId = recordId
    ? await supabase.from(table).select("*").eq("Record_Id", recordId).single()
    : null;
  const eqRecordIdLower = recordId
    ? await supabase.from(table).select("*").eq("record_id", recordId).single()
    : null;

  return NextResponse.json({
    table,
    sampleKeys: keys,
    sampleRecordId: recordId,
    eqRecordId: eqRecordId
      ? { ok: !eqRecordId.error, error: eqRecordId.error?.message ?? null }
      : null,
    eqRecordIdLower: eqRecordIdLower
      ? { ok: !eqRecordIdLower.error, error: eqRecordIdLower.error?.message ?? null }
      : null,
    selectOne: { ok: !one.error, error: one.error?.message ?? null },
  });
}

