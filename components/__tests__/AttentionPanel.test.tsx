/** @vitest-environment jsdom */
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { AttentionPanel } from "@/components/AttentionPanel";
import { shipments } from "@/lib/shipments";

const delayed = shipments.filter(item => item.status === "Delayed");

describe("AttentionPanel", () => {
  it("lists each delay and counts down as they are reviewed", async () => {
    render(<AttentionPanel delayed={delayed} loading={false} />);
    expect(screen.getByText("2 of 2 delays still to review.")).toBeInTheDocument();
    expect(screen.getByText(/no revised ETA yet/)).toBeInTheDocument();
    const boxes = screen.getAllByRole("checkbox", { name: "Reviewed" });
    await userEvent.click(boxes[0]);
    expect(screen.getByText("1 of 2 delays still to review.")).toBeInTheDocument();
    await userEvent.click(boxes[1]);
    expect(screen.getByText("Every delay has been reviewed.")).toBeInTheDocument();
    await userEvent.click(boxes[1]);
    expect(screen.getByText("1 of 2 delays still to review.")).toBeInTheDocument();
  });

  it("says so when nothing is delayed", () => {
    render(<AttentionPanel delayed={[]} loading={false} />);
    expect(screen.getByText("No delayed shipments in the snapshot.")).toBeInTheDocument();
  });
});
