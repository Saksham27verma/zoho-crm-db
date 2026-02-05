import Link from "next/link";
import { notFound } from "next/navigation";
import { DetailField } from "@/components/DetailField";
import { DetailSection } from "@/components/DetailSection";
import { formatValue, pickFirst } from "@/lib/format";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { keysUsedBySections, VISITOR_SECTIONS, type VisitorRow } from "@/lib/visitorFields";

export const dynamic = "force-dynamic";

const TABLE_ENV = process.env.VISITORS_TABLE ?? "visitors";
const TABLE_CANDIDATES = Array.from(
  new Set([TABLE_ENV, TABLE_ENV.toLowerCase(), "visitors", "zoho_visitor_table"]),
);

function labelize(key: string) {
  return key
    .replace(/_/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (m) => m.toUpperCase());
}

function Value({ value }: { value: unknown }) {
  if (value === null || value === undefined || value === "") {
    return <span className="text-zinc-400">—</span>;
  }
  return <span className="wrap-break-word">{formatValue(value)}</span>;
}

export default async function VisitorDetailsPage({
  params,
  searchParams,
}: {
  params: { id: string } | Promise<{ id: string }>;
  searchParams?:
    | { idCol?: string | string[] }
    | Promise<{ idCol?: string | string[] }>;
}) {
  const resolvedParams = await Promise.resolve(params);
  const resolvedSearchParams = await Promise.resolve(searchParams);
  const { id } = resolvedParams;
  let supabase: ReturnType<typeof createServiceRoleClient>;
  try {
    supabase = createServiceRoleClient();
  } catch (e) {
    const message = e instanceof Error ? e.message : "Missing Supabase config.";
    return (
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="rounded-lg border border-zinc-200 bg-white p-6">
          <h1 className="text-base font-semibold text-zinc-900">
            Supabase isn’t configured yet
          </h1>
          <p className="mt-2 text-sm text-zinc-700">{message}</p>
          <p className="mt-4">
            <Link
              href="/visitors"
              className="text-sm font-medium text-blue-700 hover:underline"
            >
              Back to visitors
            </Link>
          </p>
        </div>
      </div>
    );
  }

  const idValue: string | number = /^\d+$/.test(id) ? Number(id) : id;
  const idColRaw = resolvedSearchParams?.idCol;
  const idColFromUrl = Array.isArray(idColRaw) ? idColRaw[0] : idColRaw;

  let visitor: VisitorRow | null = null;
  let bestError: { message: string; code?: string } | null = null;
  let lastError: { message: string; code?: string } | null = null;
  let notFoundOnly = true;

  const idColCandidates = idColFromUrl
    ? Array.from(new Set([idColFromUrl, idColFromUrl.toLowerCase()]))
    : ["id", "record_id", "Record_Id", "visitor_id", "Visitor_Id"];

  for (const table of TABLE_CANDIDATES) {
    for (const col of idColCandidates) {
      // eslint-disable-next-line no-await-in-loop
      const res = await supabase.from(table).select("*").eq(col, idValue).single();
      if (!res.error) {
        visitor = res.data as VisitorRow;
        bestError = null;
        lastError = null;
        notFoundOnly = false;
        break;
      }

      lastError = { message: res.error.message, code: res.error.code };

      // PGRST116 = 0 rows for .single()
      if (res.error.code !== "PGRST116") notFoundOnly = false;

      // Prefer keeping a meaningful error (avoid overwriting with "table not found" from later fallbacks).
      const msg = res.error.message ?? "";
      const isTableNotFound = msg.includes("Could not find the table");
      if (!isTableNotFound) {
        bestError = { message: res.error.message, code: res.error.code };
      }
    }
    if (visitor) break;
  }

  const error = bestError ?? lastError;

  if (!visitor && notFoundOnly) notFound();

  if (!visitor && error) {
    // When the record doesn't exist, show a standard 404.
    if (error.code === "PGRST116") notFound();

    return (
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="rounded-lg border border-red-200 bg-white p-6">
          <h1 className="text-base font-semibold text-red-700">
            Couldn’t load visitor
          </h1>
          <p className="mt-2 text-sm text-zinc-700">{error.message}</p>
          <p className="mt-4">
            <Link
              href="/visitors"
              className="text-sm font-medium text-blue-700 hover:underline"
            >
              Back to visitors
            </Link>
          </p>
        </div>
      </div>
    );
  }

  if (!visitor) notFound();

  const v = visitor as VisitorRow;
  const usedKeys = keysUsedBySections(VISITOR_SECTIONS);
  const otherEntries = Object.entries(v)
    .filter(([k]) => !usedKeys.has(k))
    .filter(([k]) => !["id"].includes(k))
    .sort(([a], [b]) => a.localeCompare(b));

  const title =
    (pickFirst(v, ["name", "visitor_name", "full_name"]) as string | undefined) ??
    "Visitor";

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <div className="text-xs font-medium uppercase tracking-wide text-zinc-500">
            <Link href="/visitors" className="hover:text-zinc-700 hover:underline">
              Visitors
            </Link>{" "}
            <span className="mx-1">/</span>
            <span className="text-zinc-700">Visitor Details</span>
          </div>
          <h1 className="mt-1 truncate text-xl font-semibold text-zinc-900">
            {title}
          </h1>
        </div>
        <div className="flex gap-2">
          <Link
            href="/visitors"
            className="inline-flex items-center justify-center rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm font-medium text-zinc-800 shadow-sm hover:bg-zinc-50"
          >
            Back
          </Link>
        </div>
      </div>

      <div className="space-y-5">
        {VISITOR_SECTIONS.map((section) => (
          <DetailSection key={section.title} title={section.title}>
            {section.fields.map((field) => {
              const raw = pickFirst(v, field.keys);
              return (
                <DetailField
                  key={field.label}
                  label={field.label}
                  value={<Value value={raw} />}
                />
              );
            })}
          </DetailSection>
        ))}

        <DetailSection title="Other Details">
          {otherEntries.length > 0 ? (
            otherEntries.map(([k, val]) => (
              <DetailField key={k} label={labelize(k)} value={<Value value={val} />} />
            ))
          ) : (
            <div className="py-6 text-sm text-zinc-500">No additional fields.</div>
          )}
        </DetailSection>
      </div>
    </div>
  );
}

