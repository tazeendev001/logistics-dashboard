import type { ShipmentFeed } from "./shipments";

export async function fetchShipmentFeed(signal?: AbortSignal): Promise<ShipmentFeed> {
  const response = await fetch("/api/shipments", { signal, headers: { accept: "application/json" } });
  if (!response.ok) throw new Error(`The shipment feed answered ${response.status}.`);
  const body: unknown = await response.json();
  if (!body || typeof body !== "object" || !Array.isArray((body as ShipmentFeed).shipments)) {
    throw new Error("The shipment feed returned an unexpected payload.");
  }
  return body as ShipmentFeed;
}
