import { countByStatus } from "./query";
import type { Shipment, ShipmentStatus } from "./shipments";

export type ShipmentSummary = {
  total: number;
  counts: Record<ShipmentStatus, number>;
  /** Mean route progress of shipments not yet delivered, rounded; null when none are open. */
  openProgress: number | null;
  /** Delayed shipments that still have no revised ETA. */
  delayedWithoutEta: number;
  /** The in-transit shipment due first, if any. */
  nextArrival: Shipment | null;
};

export function summarize(list: readonly Shipment[]): ShipmentSummary {
  const open = list.filter(item => item.status !== "Delivered");
  const inTransit = list.filter(item => item.status === "In transit" && item.eta);
  return {
    total: list.length,
    counts: countByStatus(list),
    openProgress: open.length ? Math.round(open.reduce((sum, item) => sum + item.progress, 0) / open.length) : null,
    delayedWithoutEta: list.filter(item => item.status === "Delayed" && !item.eta).length,
    nextArrival: inTransit.reduce<Shipment | null>((first, item) => (!first || item.eta! < first.eta! ? item : first), null),
  };
}
