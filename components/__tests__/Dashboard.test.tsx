/** @vitest-environment jsdom */
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GET } from "@/app/api/shipments/route";
import { Dashboard } from "@/components/Dashboard";

vi.mock("next/navigation", () => ({ useSearchParams: () => new URLSearchParams(window.location.search) }));

const rowIds = () => within(screen.getByRole("table")).queryAllByRole("rowheader").map(cell => cell.querySelector(".shipment-id")?.textContent);

async function renderLoaded(url = "/") {
  window.history.replaceState(null, "", url);
  render(<Dashboard />);
  await screen.findByText(/^Showing \d+ of 12 shipments$/);
}

beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn(async () => GET()));
});
afterEach(() => {
  vi.unstubAllGlobals();
  window.history.replaceState(null, "", "/");
});

describe("Dashboard", () => {
  it("shows a loading state, then the full snapshot sorted by arrival", async () => {
    window.history.replaceState(null, "", "/");
    render(<Dashboard />);
    expect(screen.getByRole("status")).toHaveTextContent("Loading shipments…");
    expect(await screen.findByText("Showing 12 of 12 shipments")).toBeInTheDocument();
    expect(rowIds()[0]).toBe("DEMO-1042");
    expect(rowIds().at(-1)).toBe("DEMO-1046");
  });

  it("restores filters and sort from the URL", async () => {
    await renderLoaded("/?status=delayed&sort=progress&dir=desc");
    expect(screen.getByRole("radio", { name: /Delayed/ })).toBeChecked();
    expect(rowIds()).toEqual(["DEMO-1050", "DEMO-1046"]);
    expect(screen.getByText("Showing 2 of 12 shipments")).toBeInTheDocument();
  });

  it("filters by search and status and mirrors both into the URL", async () => {
    await renderLoaded();
    await userEvent.type(screen.getByLabelText("Search"), "london");
    expect(rowIds()).toHaveLength(4);
    expect(window.location.search).toBe("?q=london");
    expect(screen.getByRole("radio", { name: /In transit/ }).parentElement).toHaveTextContent("3");

    await userEvent.click(screen.getByRole("radio", { name: /In transit/ }));
    expect(rowIds()).toEqual(["DEMO-1041", "DEMO-1048", "DEMO-1043"]);
    expect(window.location.search).toBe("?q=london&status=in-transit");
  });

  it("toggles sort direction on a second click of the same column", async () => {
    await renderLoaded();
    const progress = screen.getByRole("button", { name: /Progress/ });
    await userEvent.click(progress);
    expect(rowIds()[0]).toBe("DEMO-1052");
    expect(window.location.search).toBe("?sort=progress");
    await userEvent.click(progress);
    expect(screen.getByRole("columnheader", { name: /Progress/ })).toHaveAttribute("aria-sort", "descending");
    expect(window.location.search).toBe("?sort=progress&dir=desc");
  });

  it("offers a reset from the empty state", async () => {
    await renderLoaded("/?q=aberdeen&sort=id");
    expect(screen.getByText("No shipments match these filters")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Export CSV" })).toBeDisabled();
    await userEvent.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(rowIds()).toHaveLength(12);
    expect(window.location.search).toBe("?sort=id");
  });

  it("shows an error with a working retry", async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(new Response("", { status: 500 })).mockImplementation(async () => GET());
    vi.stubGlobal("fetch", fetchMock);
    window.history.replaceState(null, "", "/");
    render(<Dashboard />);
    expect(await screen.findByRole("alert")).toHaveTextContent("The shipment feed answered 500.");
    await userEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(await screen.findByText("Showing 12 of 12 shipments")).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("exports the visible rows as CSV", async () => {
    const createObjectURL = vi.fn((blob: Blob) => (void blob, "blob:demo"));
    Object.assign(URL, { createObjectURL, revokeObjectURL: vi.fn() });
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
    await renderLoaded("/?status=delayed");
    await userEvent.click(screen.getByRole("button", { name: "Export CSV" }));
    const csv = await createObjectURL.mock.calls[0][0].text();
    expect(csv.split("\r\n")).toHaveLength(3);
    expect(csv).toContain("DEMO-1046,London,Birmingham");
    expect(click).toHaveBeenCalled();
    click.mockRestore();
  });
});
