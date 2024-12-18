import { Suspense } from "react";
import { Dashboard } from "@/components/Dashboard";
import { SAMPLE_AS_OF } from "@/lib/shipments";

const snapshotLabel = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "UTC" }).format(new Date(SAMPLE_AS_OF));

export default function Home() {
  return (
    <>
      <a className="skip-link" href="#shipments">Skip to shipments</a>
      <header className="masthead">
        <div className="masthead-inner">
          <span className="brand"><span className="brand-mark" aria-hidden="true">FL</span>Freightline</span>
          <span className="stamp">Sample data</span>
        </div>
      </header>
      <main className="board">
        <div className="intro">
          <p className="eyebrow">Dispatch board · snapshot {snapshotLabel} UTC</p>
          <h1>Road freight, at a glance</h1>
          <p className="intro-copy">
            Twelve synthetic shipments between UK depots. Search, filter and sort them, export the view as CSV, and work through the delays.
            Nothing here is connected to a carrier.
          </p>
        </div>
        <Suspense fallback={<p className="panel-foot">Loading dispatch board…</p>}>
          <Dashboard />
        </Suspense>
      </main>
      <footer className="page-footer">Freightline is a demo. All shipments, carriers and times are invented.</footer>
    </>
  );
}
