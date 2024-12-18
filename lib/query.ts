import type { Shipment, ShipmentStatus } from "./shipments";

export type StatusFilter = ShipmentStatus | "all";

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
