import { createServiceRoleClient } from "@/lib/supabase/server";
import { VisitorsTable } from "./VisitorsTable";
import { VISITORS_LIST_SELECT } from "@/lib/visitorsListSelect";

export const dynamic = "force-dynamic";

function tableCandidates() {
  const fromEnv = process.env.VISITORS_TABLE;
  const variants = new Set<string>();
  if (fromEnv) {
    variants.add(fromEnv);
    variants.add(fromEnv.toLowerCase());
  }
  // Common defaults / fallbacks
  variants.add("visitors");
  variants.add("Visitors");
  variants.add("visitor");
  variants.add("zoho_visitor_table");
  return [...variants];
}

const TABLE_CANDIDATES = tableCandidates();

export default async function VisitorsPage() {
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
          <p className="mt-3 text-xs text-zinc-500">
            Create <code>.env.local</code> from <code>.env.local.example</code>.
          </p>
        </div>
      </div>
    );
  }

  let data: Record<string, unknown>[] | null = null;
  let error: { message: string } | null = null;
  let tableUsed: string | null = null;
  let totalCount: number | null = null;

  const PAGE_SIZE = 50;
  const INITIAL_DIR: "asc" | "desc" = "desc";

  for (const table of TABLE_CANDIDATES) {
    // eslint-disable-next-line no-await-in-loop
    const res = await supabase
      .from(table)
      .select(VISITORS_LIST_SELECT, { count: "exact" })
      .order("Date_of_visit", { ascending: INITIAL_DIR === "asc", nullsFirst: false })
      .order("Record_Id", { ascending: true })
      .range(0, PAGE_SIZE - 1);
    if (!res.error) {
      data = (res.data as Record<string, unknown>[]) ?? [];
      tableUsed = table;
      totalCount = res.count ?? null;
      error = null;
      break;
    }
    error = { message: res.error.message };
  }

  if (error) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="rounded-lg border border-red-200 bg-white p-6">
          <h1 className="text-base font-semibold text-red-700">
            Couldn’t load visitors
          </h1>
          <p className="mt-2 text-sm text-zinc-700">{error.message}</p>
          <p className="mt-3 text-xs text-zinc-500">
            Ensure the <code>visitors</code> table exists in the <code>public</code>{" "}
            schema. If your table name differs, set <code>VISITORS_TABLE</code> in{" "}
            <code>.env.local</code>.
          </p>
        </div>
      </div>
    );
  }

  const hasNoRows = (data?.length ?? 0) === 0 && (totalCount ?? 0) === 0;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      {hasNoRows ? (
        <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <p className="font-medium">No visitors showing?</p>
          <p className="mt-1">
            Row Level Security (RLS) is likely blocking reads. Add your{" "}
            <strong>Service role key</strong> to <code className="rounded bg-amber-100 px-1">.env.local</code> so the app can read the table: Supabase Dashboard → Project Settings → API → <code className="rounded bg-amber-100 px-1">service_role</code> (secret) → copy as <code className="rounded bg-amber-100 px-1">SUPABASE_SERVICE_ROLE_KEY</code>. Restart the dev server after saving.
          </p>
        </div>
      ) : null}
      <VisitorsTable
        initialRows={data ?? []}
        totalCount={totalCount}
        initialDir={INITIAL_DIR}
        pageSize={PAGE_SIZE}
      />
      {tableUsed ? (
        <div className="mt-3 text-xs text-zinc-500">
          Using table: <span className="font-medium text-zinc-700">{tableUsed}</span>
        </div>
      ) : null}
    </div>
  );
}

