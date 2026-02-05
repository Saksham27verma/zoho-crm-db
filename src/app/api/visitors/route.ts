import { NextResponse } from "next/server";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { VISITORS_LIST_SELECT } from "@/lib/visitorsListSelect";

export const dynamic = "force-dynamic";

function intParam(value: string | null, fallback: number) {
  if (!value) return fallback;
  const n = Number(value);
  return Number.isFinite(n) ? Math.max(0, Math.floor(n)) : fallback;
}

function dirParam(value: string | null): "asc" | "desc" {
  return value === "asc" ? "asc" : "desc";
}

function strParam(value: string | null): string | null {
  const v = value?.trim();
  return v ? v : null;
}

function escapeIlike(value: string) {
  // Escape %, _ for LIKE patterns.
  return value.replace(/[%_]/g, (m) => `\\${m}`);
}

function dateParam(value: string | null): string | null {
  const v = value?.trim();
  if (!v) return null;
  // Expect YYYY-MM-DD from <input type="date">
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return null;
  return v;
}

function toIsoStartOfDayUtc(ymd: string): string {
  return `${ymd}T00:00:00.000Z`;
}

function addDays(ymd: string, days: number): string {
  const d = new Date(`${ymd}T00:00:00.000Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export async function GET(req: Request) {
  const supabase = createServiceRoleClient();
  const url = new URL(req.url);

  const table = process.env.VISITORS_TABLE ?? "visitors";
  const page = Math.max(1, intParam(url.searchParams.get("page"), 1));
  const pageSize = Math.min(500, intParam(url.searchParams.get("pageSize"), 50));
  const offset = (page - 1) * pageSize;
  const limit = pageSize;
  const dir = dirParam(url.searchParams.get("dir"));

  const q = strParam(url.searchParams.get("q"));
  const center = strParam(url.searchParams.get("center"));
  const owner = strParam(url.searchParams.get("owner"));
  const reason = strParam(url.searchParams.get("reason"));
  const reference = strParam(url.searchParams.get("reference"));
  const status = strParam(url.searchParams.get("status"));
  const dateFrom = dateParam(url.searchParams.get("dateFrom"));
  const dateTo = dateParam(url.searchParams.get("dateTo"));

  const from = offset;
  const to = offset + limit - 1;

  let query = supabase
    .from(table)
    .select(VISITORS_LIST_SELECT, { count: "exact" });

  if (center && center !== "All") query = query.eq("Center", center);
  if (owner && owner !== "All") query = query.eq("Visitor_Owner", owner);
  if (reason && reason !== "All") query = query.eq("Visit_Reason", reason);
  if (reference && reference !== "All") query = query.eq("Reference", reference);
  if (status && status !== "All") query = query.eq("Hearing_aid_status", status);

  if (dateFrom) {
    query = query.gte("Date_of_visit", toIsoStartOfDayUtc(dateFrom));
  }
  if (dateTo) {
    // Make "to" inclusive by using < startOfNextDay
    const next = addDays(dateTo, 1);
    query = query.lt("Date_of_visit", toIsoStartOfDayUtc(next));
  }

  if (q) {
    const needle = escapeIlike(q);
    const pattern = `*${needle}*`;
    query = query.or(
      [
        `Visitor_Name.ilike.${pattern}`,
        `Phone.ilike.${pattern}`,
        `Center.ilike.${pattern}`,
        `Reference.ilike.${pattern}`,
        `Hearing_aid_status.ilike.${pattern}`,
        `Visitor_Owner.ilike.${pattern}`,
        `Visit_Reason.ilike.${pattern}`,
      ].join(","),
    );
  }

  const res = await query
    .order("Date_of_visit", { ascending: dir === "asc", nullsFirst: false })
    .order("Record_Id", { ascending: true })
    .range(from, to);

  if (res.error) {
    return NextResponse.json(
      { ok: false, error: res.error.message },
      { status: 500 },
    );
  }

  return NextResponse.json({
    ok: true,
    table,
    page,
    pageSize,
    dir,
    count: res.count ?? null,
    rows: res.data ?? [],
  });
}

