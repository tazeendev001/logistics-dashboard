import { formatArrival } from "@/lib/shipments";
import type { ShipmentSummary } from "@/lib/stats";

type Props = { summary: ShipmentSummary; snapshotSize: number; loading: boolean };

export function SummaryStats({ summary, snapshotSize, loading }: Props) {
  const value = (text: string | number) => (loading ? "–" : text);
  const next = summary.nextArrival;
  return (
    <section className="stats" aria-labelledby="stats-heading" aria-busy={loading}>
      <h2 id="stats-heading" className="sr-only">Summary of shipments in the current view</h2>
      <dl>
        <div className="stat">
          <dt>In view</dt>
          <dd className="stat-value">{value(summary.total)}</dd>
          <dd className="stat-note">{loading ? "Loading snapshot" : `of ${snapshotSize} in the snapshot`}</dd>
        </div>
        <div className="stat">
          <dt>In transit</dt>
          <dd className="stat-value">{value(summary.counts["In transit"])}</dd>
          <dd className="stat-note">
            {summary.openProgress === null ? "No open shipments in view" : `Open loads average ${summary.openProgress}% of route`}
          </dd>
        </div>
        <div className="stat stat-alert">
          <dt>Delayed</dt>
          <dd className="stat-value">{value(summary.counts.Delayed)}</dd>
          <dd className="stat-note">
            {summary.delayedWithoutEta === 1 ? "1 still has no revised ETA" : `${summary.delayedWithoutEta} without a revised ETA`}
          </dd>
        </div>
        <div className="stat">
          <dt>Next arrival</dt>
          <dd className="stat-value stat-time">{value(next ? formatArrival(next) : "None")}</dd>
          <dd className="stat-note">{next ? `${next.id} into ${next.destination}` : "Nothing in transit in view"}</dd>
        </div>
      </dl>
    </section>
  );
}
