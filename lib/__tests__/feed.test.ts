import { afterEach, describe, expect, it, vi } from "vitest";
import { GET } from "@/app/api/shipments/route";
import { fetchShipmentFeed } from "@/lib/feed";
import { SAMPLE_AS_OF, shipments } from "@/lib/shipments";

afterEach(() => vi.unstubAllGlobals());

describe("GET /api/shipments", () => {
  it("serves the synthetic snapshot as JSON", async () => {
    const response = GET();
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toContain("application/json");
    const body = await response.json();
    expect(body.asOf).toBe(SAMPLE_AS_OF);
    expect(body.shipments).toHaveLength(shipments.length);
    expect(body.shipments[0]).toEqual(shipments[0]);
  });
});

describe("fetchShipmentFeed", () => {
  it("returns the feed from the API route", async () => {
    const fetchMock = vi.fn().mockResolvedValue(GET());
    vi.stubGlobal("fetch", fetchMock);
    const feed = await fetchShipmentFeed();
    expect(fetchMock).toHaveBeenCalledWith("/api/shipments", expect.objectContaining({ headers: { accept: "application/json" } }));
    expect(feed.shipments).toHaveLength(shipments.length);
  });

  it("rejects on an HTTP error", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("down", { status: 503 })));
    await expect(fetchShipmentFeed()).rejects.toThrow("The shipment feed answered 503.");
  });

  it("rejects a payload without a shipments array", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ asOf: SAMPLE_AS_OF })));
    await expect(fetchShipmentFeed()).rejects.toThrow("unexpected payload");
  });
});
