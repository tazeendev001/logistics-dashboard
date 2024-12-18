export const SHIPMENT_STATUSES = ["In transit", "Delayed", "Delivered"] as const;
export type ShipmentStatus = (typeof SHIPMENT_STATUSES)[number];

export type Shipment = {
  id: string;
  origin: string;
  destination: string;
  carrier: string;
  status: ShipmentStatus;
  /** Share of the route completed, 0–100. */
  progress: number;
  /** Planned arrival (in transit) or actual arrival (delivered), ISO 8601 UTC. Null when a delay has no new ETA yet. */
  eta: string | null;
};

/** When the synthetic snapshot was "taken"; arrivals are relative to this moment. */
export const SAMPLE_AS_OF = "2026-03-12T08:00:00Z";

/** Every record is synthetic; no carrier system is connected. */
export const shipments: readonly Shipment[] = [
  { id: "DEMO-1052", origin: "Glasgow", destination: "Manchester", carrier: "Demo Freight C", status: "In transit", progress: 18, eta: "2026-03-12T19:10:00Z" },
  { id: "DEMO-1051", origin: "Cardiff", destination: "Bristol", carrier: "Demo Freight A", status: "In transit", progress: 86, eta: "2026-03-12T11:05:00Z" },
  { id: "DEMO-1050", origin: "Southampton", destination: "Birmingham", carrier: "Demo Freight B", status: "Delayed", progress: 61, eta: "2026-03-12T21:30:00Z" },
  { id: "DEMO-1049", origin: "Newcastle", destination: "Leeds", carrier: "Demo Freight B", status: "Delivered", progress: 100, eta: "2026-03-12T07:25:00Z" },
  { id: "DEMO-1048", origin: "Bristol", destination: "London", carrier: "Demo Freight A", status: "In transit", progress: 72, eta: "2026-03-12T14:30:00Z" },
  { id: "DEMO-1047", origin: "Manchester", destination: "Leeds", carrier: "Demo Freight B", status: "Delivered", progress: 100, eta: "2026-03-12T10:15:00Z" },
  { id: "DEMO-1046", origin: "London", destination: "Birmingham", carrier: "Demo Freight A", status: "Delayed", progress: 38, eta: null },
  { id: "DEMO-1045", origin: "Leeds", destination: "Bristol", carrier: "Demo Freight C", status: "In transit", progress: 54, eta: "2026-03-12T16:45:00Z" },
  { id: "DEMO-1044", origin: "Birmingham", destination: "Manchester", carrier: "Demo Freight B", status: "Delivered", progress: 100, eta: "2026-03-12T09:40:00Z" },
  { id: "DEMO-1043", origin: "London", destination: "Leeds", carrier: "Demo Freight C", status: "In transit", progress: 24, eta: "2026-03-12T18:20:00Z" },
  { id: "DEMO-1042", origin: "Liverpool", destination: "Sheffield", carrier: "Demo Freight A", status: "Delivered", progress: 100, eta: "2026-03-11T16:50:00Z" },
  { id: "DEMO-1041", origin: "Nottingham", destination: "London", carrier: "Demo Freight C", status: "In transit", progress: 47, eta: "2026-03-12T13:15:00Z" },
];

/** Shape served by GET /api/shipments. */
export type ShipmentFeed = { asOf: string; shipments: Shipment[] };

const timeFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "UTC" });

export function formatArrival(shipment: Pick<Shipment, "status" | "eta">): string {
  if (!shipment.eta) return "Review required";
  const when = timeFormat.format(new Date(shipment.eta)).replace(",", " ·");
  return shipment.status === "Delivered" ? `Delivered ${when}` : when;
}
