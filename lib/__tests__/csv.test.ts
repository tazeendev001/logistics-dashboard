import { describe, expect, it } from "vitest";
import { csvField, shipmentsToCsv } from "@/lib/csv";
import { formatArrival, shipments } from "@/lib/shipments";

describe("csvField", () => {
  it("leaves plain values alone", () => {
    expect(csvField("DEMO-1048")).toBe("DEMO-1048");
    expect(csvField(72)).toBe("72");
  });

  it("quotes commas, quotes and newlines", () => {
    expect(csvField("Leeds, West Yorkshire")).toBe('"Leeds, West Yorkshire"');
    expect(csvField('Depot "B"')).toBe('"Depot ""B"""');
    expect(csvField("line\nbreak")).toBe('"line\nbreak"');
  });
});

describe("shipmentsToCsv", () => {
  it("writes a header and one CRLF-separated row per shipment", () => {
    const lines = shipmentsToCsv(shipments.filter(item => ["DEMO-1048", "DEMO-1047"].includes(item.id))).split("\r\n");
    expect(lines[0]).toBe("Shipment,Origin,Destination,Carrier,Status,Progress,Arrival");
    expect(lines).toHaveLength(3);
    expect(lines[1]).toBe("DEMO-1048,Bristol,London,Demo Freight A,In transit,72%,12 Mar · 14:30");
  });

  it("returns only the header for an empty view", () => {
    expect(shipmentsToCsv([])).toBe("Shipment,Origin,Destination,Carrier,Status,Progress,Arrival");
  });
});

describe("formatArrival", () => {
  it("formats planned and actual arrivals in UTC", () => {
    expect(formatArrival({ status: "In transit", eta: "2026-03-12T14:30:00Z" })).toBe("12 Mar · 14:30");
    expect(formatArrival({ status: "Delivered", eta: "2026-03-12T09:40:00Z" })).toBe("Delivered 12 Mar · 09:40");
  });

  it("asks for review when a delay has no ETA", () => {
    expect(formatArrival({ status: "Delayed", eta: null })).toBe("Review required");
  });
});
