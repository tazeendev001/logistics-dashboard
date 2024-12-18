import type { ShipmentStatus } from "@/lib/shipments";

const tone: Record<ShipmentStatus, string> = { "In transit": "transit", Delayed: "delayed", Delivered: "delivered" };

export function StatusBadge({ status }: { status: ShipmentStatus }) {
  return <span className={`badge badge-${tone[status]}`}>{status}</span>;
}
