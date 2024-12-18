"use client";

import { useMemo } from "react";
import { shipmentsToCsv } from "@/lib/csv";
import { applyQuery, countByStatus, DEFAULT_QUERY, filterShipments, type SortKey } from "@/lib/query";
import type { Shipment } from "@/lib/shipments";
import { summarize } from "@/lib/stats";
import { AttentionPanel } from "./AttentionPanel";
import { useShipmentFeed, useShipmentQuery } from "./hooks";
import { ShipmentFilters } from "./ShipmentFilters";
import { ShipmentTable } from "./ShipmentTable";
import { SummaryStats } from "./SummaryStats";

const noShipments: Shipment[] = [];

function downloadCsv(rows: Shipment[]) {
  const url = URL.createObjectURL(new Blob([shipmentsToCsv(rows)], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "freightline-shipments.csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function Dashboard() {
  const [feed, retry] = useShipmentFeed();
  const [query, updateQuery] = useShipmentQuery();
  const all = feed.status === "ready" ? feed.feed.shipments : noShipments;
  const loading = feed.status === "loading";

  const visible = useMemo(() => applyQuery(all, query), [all, query]);
  const summary = useMemo(() => summarize(visible), [visible]);
  const statusCounts = useMemo(() => countByStatus(filterShipments(all, "all", query.q)), [all, query.q]);
  const delayed = useMemo(() => all.filter(item => item.status === "Delayed"), [all]);

  const sortBy = (key: SortKey) =>
    updateQuery(key === query.sort ? { dir: query.dir === "asc" ? "desc" : "asc" } : { sort: key, dir: "asc" });

  return (
    <>
      <SummaryStats summary={summary} snapshotSize={all.length} loading={loading} />
      <div className="board-grid">
        <section className="panel" id="shipments" aria-labelledby="shipments-heading">
          <div className="panel-head">
            <div>
              <h2 id="shipments-heading">Shipments</h2>
              <p className="panel-sub">Sort by any column. Filters are kept in the URL.</p>
            </div>
            <button type="button" className="button-quiet" onClick={() => downloadCsv(visible)} disabled={visible.length === 0}>
              Export CSV
            </button>
          </div>
          <ShipmentFilters query={query} counts={statusCounts} onChange={updateQuery} />
          {feed.status === "error" ? (
            <div className="state state-error" role="alert">
              <h3>Shipments could not be loaded</h3>
              <p>{feed.message}</p>
              <button type="button" className="button-solid" onClick={retry}>Try again</button>
            </div>
          ) : (
            <ShipmentTable rows={visible} loading={loading} sort={query.sort} dir={query.dir} onSort={sortBy} />
          )}
          {feed.status === "ready" && visible.length === 0 && (
            <div className="state">
              <h3>No shipments match these filters</h3>
              <p>Try a shipment ID, a city or a carrier name.</p>
              <button type="button" className="button-solid" onClick={() => updateQuery({ q: DEFAULT_QUERY.q, status: DEFAULT_QUERY.status })}>
                Clear filters
              </button>
            </div>
          )}
          <p className="panel-foot" role="status">
            {loading ? "Loading shipments…" : `Showing ${visible.length} of ${all.length} shipments`}
          </p>
        </section>
        <AttentionPanel delayed={delayed} loading={loading} />
      </div>
    </>
  );
}
