import { formatArrival, type Shipment } from "./shipments";

/** RFC 4180 quoting: fields containing a comma, quote or newline are wrapped and inner quotes doubled. */
export function csvField(value: string | number): string {
  const text = String(value);
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function shipmentsToCsv(list: readonly Shipment[]): string {
  const header = ["Shipment", "Origin", "Destination", "Carrier", "Status", "Progress", "Arrival"];
  const rows = list.map(item => [item.id, item.origin, item.destination, item.carrier, item.status, `${item.progress}%`, formatArrival(item)]);
  return [header, ...rows].map(row => row.map(csvField).join(",")).join("\r\n");
}
