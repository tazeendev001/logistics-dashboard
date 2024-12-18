import { SHIPMENT_STATUSES, type Shipment, type ShipmentStatus } from "./shipments";

export type StatusFilter = ShipmentStatus | "all";
export const SORT_KEYS = ["eta", "id", "route", "status", "progress"] as const;
export type SortKey = (typeof SORT_KEYS)[number];
export type SortDir = "asc" | "desc";

export type ShipmentQuery = { q: string; status: StatusFilter; sort: SortKey; dir: SortDir };
export const DEFAULT_QUERY: ShipmentQuery = { q: "", status: "all", sort: "eta", dir: "asc" };

const statusSlug = (status: ShipmentStatus) => status.toLowerCase().replace(" ", "-");

export function matchesSearch(shipment: Shipment, search: string): boolean {
  const needle = search.trim().toLowerCase();
  if (!needle) return true;
  return [shipment.id, shipment.origin, shipment.destination, shipment.carrier].some(field => field.toLowerCase().includes(needle));
}

export function filterShipments(list: readonly Shipment[], status: StatusFilter, search: string): Shipment[] {
  return list.filter(item => (status === "all" || item.status === status) && matchesSearch(item, search));
}

export function countByStatus(list: readonly Shipment[]): Record<ShipmentStatus, number> {
  const counts: Record<ShipmentStatus, number> = { "In transit": 0, Delayed: 0, Delivered: 0 };
  for (const item of list) counts[item.status] += 1;
  return counts;
}

// Delays first: dispatchers sort by status to find the work that needs them.
const statusRank: Record<ShipmentStatus, number> = { Delayed: 0, "In transit": 1, Delivered: 2 };

const comparators: Record<SortKey, (a: Shipment, b: Shipment) => number> = {
  id: (a, b) => a.id.localeCompare(b.id),
  route: (a, b) => a.origin.localeCompare(b.origin) || a.destination.localeCompare(b.destination),
  status: (a, b) => statusRank[a.status] - statusRank[b.status],
  progress: (a, b) => a.progress - b.progress,
  eta: (a, b) => (a.eta ?? "").localeCompare(b.eta ?? ""),
};

/** Sorts a copy. Shipments without an ETA always sink to the bottom; ties fall back to shipment ID. */
export function sortShipments(list: readonly Shipment[], key: SortKey, dir: SortDir): Shipment[] {
  const sign = dir === "asc" ? 1 : -1;
  return [...list].sort((a, b) => {
    if (key === "eta" && !a.eta !== !b.eta) return a.eta ? -1 : 1;
    return sign * comparators[key](a, b) || a.id.localeCompare(b.id);
  });
}

export function applyQuery(list: readonly Shipment[], query: ShipmentQuery): Shipment[] {
  return sortShipments(filterShipments(list, query.status, query.q), query.sort, query.dir);
}

/** Reads a query from URL search params, falling back to defaults for anything missing or unknown. */
export function parseQuery(params: { get(name: string): string | null }): ShipmentQuery {
  const status = SHIPMENT_STATUSES.find(value => statusSlug(value) === params.get("status")) ?? DEFAULT_QUERY.status;
  const sort = SORT_KEYS.find(key => key === params.get("sort")) ?? DEFAULT_QUERY.sort;
  const dir = params.get("dir") === "desc" ? "desc" : "asc";
  return { q: params.get("q") ?? "", status, sort, dir };
}

/** Writes only non-default values, so the plain dashboard URL stays clean. */
export function serializeQuery(query: ShipmentQuery): string {
  const params = new URLSearchParams();
  if (query.q.trim()) params.set("q", query.q.trim());
  if (query.status !== "all") params.set("status", statusSlug(query.status));
  if (query.sort !== DEFAULT_QUERY.sort) params.set("sort", query.sort);
  if (query.dir !== DEFAULT_QUERY.dir) params.set("dir", query.dir);
  return params.toString();
}
