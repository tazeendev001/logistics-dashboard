/** @vitest-environment jsdom */
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SummaryStats } from "@/components/SummaryStats";
import { shipments } from "@/lib/shipments";
import { summarize } from "@/lib/stats";

const valueOf = (term: string) => screen.getByText(term, { selector: "dt" }).nextElementSibling;

describe("SummaryStats", () => {
  it("shows counts, open progress and the next arrival", () => {
    render(<SummaryStats summary={summarize(shipments)} snapshotSize={12} loading={false} />);
    expect(valueOf("In view")).toHaveTextContent("12");
    expect(valueOf("In transit")).toHaveTextContent("6");
    expect(valueOf("Delayed")).toHaveTextContent("2");
    expect(valueOf("Next arrival")).toHaveTextContent("12 Mar · 11:05");
    expect(screen.getByText("Open loads average 50% of route")).toBeInTheDocument();
    expect(screen.getByText("DEMO-1051 into Bristol")).toBeInTheDocument();
  });

  it("uses placeholders while loading", () => {
    render(<SummaryStats summary={summarize([])} snapshotSize={0} loading />);
    expect(valueOf("In view")).toHaveTextContent("–");
    expect(screen.getByText("Loading snapshot")).toBeInTheDocument();
  });
});
