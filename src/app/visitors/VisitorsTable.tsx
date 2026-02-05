"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { findKey, formatDateOnly, formatValue, normalizeKey, pickFirst } from "@/lib/format";

type Row = Record<string, unknown>;

function getIdInfo(row: Row): { id?: string; key?: string } {
  const preferredKeys = [
    "id",
    "visitor_id",
    "visitorid",
    "zoho_id",
    "record_id",
    "uuid",
  ];

  const exact = findKey(row, preferredKeys);
  const fromExact = exact ? row[exact as string] : undefined;
  if (typeof fromExact === "string" || typeof fromExact === "number") {
    return { id: String(fromExact), key: String(exact) };
  }

  // Fallback: first column whose normalized name ends with "id"
  const idLikeKey = Object.keys(row).find((k) => normalizeKey(k).endsWith("id"));
  if (idLikeKey) {
    const v = row[idLikeKey];
    if (typeof v === "string" || typeof v === "number") {
      return { id: String(v), key: idLikeKey };
    }
  }

  return {};
}

function getDisplay(row: Row) {
  const name = pickFirst(row, [
    "name",
    "visitor_name",
    "visitorname",
    "full_name",
    "fullname",
    "visitor name",
    "title",
  ]);
  const phone = pickFirst(row, [
    "phone",
    "mobile",
    "phone_number",
    "phonenumber",
    "contact",
    "contact_number",
  ]);
  const center = pickFirst(row, [
    "center",
    "centre",
    "branch",
    "location",
    "store",
    "clinic",
  ]);
  const hearingAidStatus = pickFirst(row, [
    "hearing_aid_status",
    "Hearing_aid_status",
    "Hearing aid status",
    "ha_status",
  ]);
  const dateOfVisit = pickFirst(row, [
    "date_of_visit",
    "date of visit",
    "visit_date",
    "Date_of_visit",
  ]);
  const reference = pickFirst(row, ["reference", "Reference", "ref", "source"]);
  const owner = pickFirst(row, ["visitor_owner", "Visitor_Owner", "owner", "Owner"]);
  const visitReason = pickFirst(row, [
    "visit_reason",
    "Visit_Reason",
    "reason_for_visit",
    "reason",
  ]);
  return {
    name: name ? formatValue(name) : "—",
    phone: phone ? formatValue(phone) : "—",
    center: center ? formatValue(center) : "—",
    dateOfVisit: dateOfVisit ? formatDateOnly(dateOfVisit) : "—",
    reference: reference ? formatValue(reference) : "—",
    hearingAidStatus: hearingAidStatus ? formatValue(hearingAidStatus) : "—",
    owner: owner ? formatValue(owner) : "—",
    visitReason: visitReason ? formatValue(visitReason) : "—",
  };
}

export function VisitorsTable({
  initialRows,
  totalCount,
  pageSize,
  initialDir,
}: {
  initialRows: Row[];
  totalCount: number | null;
  pageSize: number;
  initialDir: "asc" | "desc";
}) {
  const [rows, setRows] = useState<Row[]>(initialRows);
  const [serverCount, setServerCount] = useState<number | null>(totalCount);
  const [serverLoading, setServerLoading] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const [query, setQuery] = useState("");
  const [centerFilter, setCenterFilter] = useState<string>("All");
  const [ownerFilter, setOwnerFilter] = useState<string>("All");
  const [reasonFilter, setReasonFilter] = useState<string>("All");
  const [referenceFilter, setReferenceFilter] = useState<string>("All");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [dateFrom, setDateFrom] = useState<string>("");
  const [dateTo, setDateTo] = useState<string>("");
  const [sort, setSort] = useState<{
    key: "dateOfVisit" | "name" | "center";
    dir: "asc" | "desc";
  }>({ key: "dateOfVisit", dir: initialDir });
  const [page, setPage] = useState(1);
  const [pageSizeState, setPageSizeState] = useState(pageSize);

  const [filterOptions, setFilterOptions] = useState<{
    centers: string[];
    owners: string[];
    reasons: string[];
    references: string[];
    statuses: string[];
  }>({
    centers: ["All"],
    owners: ["All"],
    reasons: ["All"],
    references: ["All"],
    statuses: ["All"],
  });
  const [filterOptionsError, setFilterOptionsError] = useState<string | null>(null);

  // Load distinct values for filters (across full table)
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        setFilterOptionsError(null);
        const res = await fetch("/api/visitors/filters");
        const json = (await res.json()) as
          | {
              ok: true;
              centers: string[];
              owners: string[];
              reasons: string[];
              references: string[];
              statuses: string[];
            }
          | { ok: false; error: string };
        if (!res.ok || !json.ok) {
          throw new Error((json as any).error ?? "Failed to load filter options.");
        }
        if (!cancelled) {
          setFilterOptions({
            centers: json.centers,
            owners: json.owners,
            reasons: json.reasons,
            references: json.references,
            statuses: json.statuses,
          });
        }
      } catch (e) {
        if (!cancelled) {
          setFilterOptionsError(
            e instanceof Error ? e.message : "Failed to load filter options.",
          );
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Reset to page 1 when filters/search/sort/page size changes
  useEffect(() => {
    setPage(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    query,
    centerFilter,
    ownerFilter,
    reasonFilter,
    referenceFilter,
    statusFilter,
    dateFrom,
    dateTo,
    sort,
    pageSizeState,
  ]);

  function getRawDateOfVisit(row: Row): number | null {
    const raw = pickFirst(row, [
      "date_of_visit",
      "date of visit",
      "visit_date",
      "Date_of_visit",
    ]);
    if (raw === null || raw === undefined || raw === "") return null;
    const d = raw instanceof Date ? raw : new Date(String(raw));
    const t = d.getTime();
    return Number.isNaN(t) ? null : t;
  }

  // (Used in the details view; kept here for future client-side enhancements.)
  void getRawDateOfVisit;

  // Server-side fetch for full-table filtering/search/sort/pagination
  useEffect(() => {
    let cancelled = false;
    (async () => {
      setServerLoading(true);
      setServerError(null);
      try {
        const qs = new URLSearchParams({
          page: String(page),
          pageSize: String(pageSizeState),
          dir: sort.key === "dateOfVisit" ? sort.dir : initialDir,
        });
        if (query.trim()) qs.set("q", query.trim());
        if (centerFilter !== "All") qs.set("center", centerFilter);
        if (ownerFilter !== "All") qs.set("owner", ownerFilter);
        if (reasonFilter !== "All") qs.set("reason", reasonFilter);
        if (referenceFilter !== "All") qs.set("reference", referenceFilter);
        if (statusFilter !== "All") qs.set("status", statusFilter);
        if (dateFrom) qs.set("dateFrom", dateFrom);
        if (dateTo) qs.set("dateTo", dateTo);

        const res = await fetch(`/api/visitors?${qs.toString()}`);
        const json = (await res.json()) as
          | { ok: true; rows: Row[]; count: number | null }
          | { ok: false; error: string };
        if (!res.ok || !json.ok) {
          throw new Error((json as any).error ?? "Failed to load visitors.");
        }
        if (!cancelled) {
          setRows(json.rows ?? []);
          setServerCount(json.count ?? null);
        }
      } catch (e) {
        if (!cancelled) {
          setServerError(e instanceof Error ? e.message : "Failed to load visitors.");
        }
      } finally {
        if (!cancelled) setServerLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [
    page,
    pageSizeState,
    query,
    centerFilter,
    ownerFilter,
    reasonFilter,
    referenceFilter,
    statusFilter,
    dateFrom,
    dateTo,
    sort,
    initialDir,
  ]);

  const totalPages = useMemo(() => {
    if (!serverCount) return null;
    return Math.max(1, Math.ceil(serverCount / pageSizeState));
  }, [serverCount, pageSizeState]);

  function toggleDateSort() {
    setSort((s) => ({
      key: "dateOfVisit",
      dir: s.key === "dateOfVisit" && s.dir === "desc" ? "asc" : "desc",
    }));
  }

  return (
    <div className="rounded-lg border border-zinc-200 bg-white">
      <div className="flex flex-col gap-3 border-b border-zinc-200 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <h1 className="text-base font-semibold text-zinc-900">Visitors</h1>
        <div className="w-full sm:w-[320px]">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search visitors…"
            className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 shadow-sm focus:border-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-200"
            inputMode="search"
          />
        </div>
      </div>

      <div className="flex flex-col gap-3 border-b border-zinc-200 px-4 py-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3 sm:px-6">
        <div className="flex flex-col gap-1">
          <div className="text-xs font-medium text-zinc-600">Center</div>
          <select
            value={centerFilter}
            onChange={(e) => setCenterFilter(e.target.value)}
            className="h-9 rounded-md border border-zinc-300 bg-white px-2 text-sm text-zinc-900 shadow-sm focus:border-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-200"
          >
            {filterOptions.centers.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <div className="text-xs font-medium text-zinc-600">Owner</div>
          <select
            value={ownerFilter}
            onChange={(e) => setOwnerFilter(e.target.value)}
            className="h-9 rounded-md border border-zinc-300 bg-white px-2 text-sm text-zinc-900 shadow-sm focus:border-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-200"
          >
            {filterOptions.owners.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <div className="text-xs font-medium text-zinc-600">Visit Reason</div>
          <select
            value={reasonFilter}
            onChange={(e) => setReasonFilter(e.target.value)}
            className="h-9 rounded-md border border-zinc-300 bg-white px-2 text-sm text-zinc-900 shadow-sm focus:border-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-200"
          >
            {filterOptions.reasons.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <div className="text-xs font-medium text-zinc-600">Reference</div>
          <select
            value={referenceFilter}
            onChange={(e) => setReferenceFilter(e.target.value)}
            className="h-9 rounded-md border border-zinc-300 bg-white px-2 text-sm text-zinc-900 shadow-sm focus:border-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-200"
          >
            {filterOptions.references.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <div className="text-xs font-medium text-zinc-600">Hearing aid status</div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-9 rounded-md border border-zinc-300 bg-white px-2 text-sm text-zinc-900 shadow-sm focus:border-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-200"
          >
            {filterOptions.statuses.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <div className="text-xs font-medium text-zinc-600">Date of visit (from)</div>
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="h-9 rounded-md border border-zinc-300 bg-white px-2 text-sm text-zinc-900 shadow-sm focus:border-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-200"
          />
        </div>

        <div className="flex flex-col gap-1">
          <div className="text-xs font-medium text-zinc-600">Date of visit (to)</div>
          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="h-9 rounded-md border border-zinc-300 bg-white px-2 text-sm text-zinc-900 shadow-sm focus:border-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-200"
          />
        </div>

        <button
          type="button"
          onClick={() => {
            setCenterFilter("All");
            setOwnerFilter("All");
            setReasonFilter("All");
            setReferenceFilter("All");
            setStatusFilter("All");
            setDateFrom("");
            setDateTo("");
            setQuery("");
          }}
          className="mt-4 inline-flex h-9 items-center justify-center rounded-md border border-zinc-300 bg-white px-3 text-sm font-medium text-zinc-800 shadow-sm hover:bg-zinc-50 sm:mt-6"
        >
          Reset
        </button>

        {filterOptionsError ? (
          <div className="mt-4 text-xs text-red-700 sm:mt-6">
            {filterOptionsError}
          </div>
        ) : null}
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full border-separate border-spacing-0">
          <thead>
            <tr className="bg-zinc-50 text-left text-xs font-semibold uppercase tracking-wide text-zinc-600">
              <th className="sticky left-0 z-10 bg-zinc-50 px-4 py-3 sm:px-6">
                Name
              </th>
              <th className="px-4 py-3 sm:px-6">Phone</th>
              <th className="px-4 py-3 sm:px-6">Center</th>
              <th className="px-4 py-3 sm:px-6">
                <button
                  type="button"
                  onClick={toggleDateSort}
                  className="inline-flex items-center gap-1 hover:text-zinc-800"
                  title="Sort by date of visit"
                >
                  Date of visit
                  <span className="text-[10px]">
                    {sort.key === "dateOfVisit" ? (sort.dir === "asc" ? "▲" : "▼") : ""}
                  </span>
                </button>
              </th>
              <th className="px-4 py-3 sm:px-6">Reference</th>
              <th className="px-4 py-3 sm:px-6">Hearing aid status</th>
            </tr>
          </thead>
          <tbody className="text-sm">
            {serverError ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-sm text-red-700 sm:px-6">
                  {serverError}
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-10 text-center text-sm text-zinc-500 sm:px-6"
                >
                  {serverLoading ? "Loading…" : "No visitors found."}
                </td>
              </tr>
            ) : (
              rows.map((row, idx) => {
                const { id, key: idKey } = getIdInfo(row);
                const { name, phone, center, dateOfVisit, reference, hearingAidStatus } =
                  getDisplay(row);
                const zebra = idx % 2 ? "bg-white" : "bg-zinc-50/40";
                const nameShown = name !== "—" ? name : id ? `Visitor ${id}` : "—";
                const href =
                  id && idKey
                    ? `/visitors/${encodeURIComponent(id)}?idCol=${encodeURIComponent(idKey)}`
                    : id
                      ? `/visitors/${encodeURIComponent(id)}`
                      : undefined;
                return (
                  <tr key={id ?? idx} className={`${zebra} border-t border-zinc-100`}>
                    <td className="sticky left-0 z-10 bg-inherit px-4 py-3 sm:px-6">
                      {href ? (
                        <Link
                          href={href}
                          className="font-medium text-blue-700 hover:text-blue-800 hover:underline"
                        >
                          {nameShown}
                        </Link>
                      ) : (
                        <span className="font-medium text-zinc-800">{nameShown}</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-zinc-700 sm:px-6">{phone}</td>
                    <td className="px-4 py-3 text-zinc-700 sm:px-6">{center}</td>
                    <td className="px-4 py-3 text-zinc-700 sm:px-6">
                      {dateOfVisit}
                    </td>
                    <td className="px-4 py-3 text-zinc-700 sm:px-6">{reference}</td>
                    <td className="px-4 py-3 text-zinc-700 sm:px-6">
                      {hearingAidStatus}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <div className="border-t border-zinc-200 px-4 py-3 text-xs text-zinc-500 sm:px-6">
        Showing{" "}
        <span className="font-medium text-zinc-700">{rows.length}</span> of{" "}
        <span className="font-medium text-zinc-700">
          {serverCount ?? "…"}
        </span>
      </div>

      <div className="flex flex-col gap-3 border-t border-zinc-200 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-center gap-2 text-sm text-zinc-700">
          <span className="text-xs font-medium text-zinc-600">Rows per page</span>
          <select
            value={pageSizeState}
            onChange={(e) => setPageSizeState(Number(e.target.value))}
            className="h-9 rounded-md border border-zinc-300 bg-white px-2 text-sm text-zinc-900 shadow-sm focus:border-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-200"
          >
            {[25, 50, 100, 200].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page <= 1 || serverLoading}
            className="inline-flex h-9 items-center justify-center rounded-md border border-zinc-300 bg-white px-3 text-sm font-medium text-zinc-800 shadow-sm hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Prev
          </button>
          <div className="text-sm text-zinc-700">
            Page <span className="font-medium">{page}</span>
            {totalPages ? (
              <>
                {" "}
                of <span className="font-medium">{totalPages}</span>
              </>
            ) : null}
          </div>
          <button
            type="button"
            onClick={() => setPage((p) => (totalPages ? Math.min(totalPages, p + 1) : p + 1))}
            disabled={(totalPages ? page >= totalPages : false) || serverLoading}
            className="inline-flex h-9 items-center justify-center rounded-md border border-zinc-300 bg-white px-3 text-sm font-medium text-zinc-800 shadow-sm hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}

