/** @vitest-environment jsdom */
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ShipmentTable } from "@/components/ShipmentTable";
import { shipments } from "@/lib/shipments";

describe("ShipmentTable", () => {
  it("renders one row per shipment with the ID as row header", () => {
    render(<ShipmentTable rows={[...shipments]} loading={false} sort="eta" dir="asc" onSort={() => {}} />);
    const table = screen.getByRole("table");
    expect(within(table).getAllByRole("row")).toHaveLength(shipments.length + 1);
    expect(screen.getByRole("rowheader", { name: /DEMO-1046/ })).toBeInTheDocument();
    expect(screen.getByLabelText("DEMO-1048 route progress")).toHaveValue(72);
  });

  it("marks only the active column as sorted", () => {
    render(<ShipmentTable rows={[...shipments]} loading={false} sort="progress" dir="desc" onSort={() => {}} />);
    expect(screen.getByRole("columnheader", { name: /Progress/ })).toHaveAttribute("aria-sort", "descending");
    expect(screen.getByRole("columnheader", { name: /Arrival/ })).not.toHaveAttribute("aria-sort");
    expect(screen.getByRole("table")).toHaveAccessibleName("Shipments sorted by progress, descending");
  });

  it("reports which column was clicked", async () => {
    const onSort = vi.fn();
    render(<ShipmentTable rows={[...shipments]} loading={false} sort="eta" dir="asc" onSort={onSort} />);
    await userEvent.click(screen.getByRole("button", { name: /Route/ }));
    expect(onSort).toHaveBeenCalledWith("route");
  });

  it("shows placeholder rows while loading", () => {
    render(<ShipmentTable rows={[]} loading sort="eta" dir="asc" onSort={() => {}} />);
    expect(screen.getByRole("table")).toHaveAttribute("aria-busy", "true");
    expect(screen.queryAllByRole("rowheader")).toHaveLength(0);
  });
});
