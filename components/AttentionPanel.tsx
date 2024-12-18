"use client";

import { useState } from "react";
import { formatArrival, type Shipment } from "@/lib/shipments";

type Props = { delayed: Shipment[]; loading: boolean };

export function AttentionPanel({ delayed, loading }: Props) {
  const [reviewed, setReviewed] = useState<ReadonlySet<string>>(new Set());
  const toggle = (id: string) =>
    setReviewed(current => {
      const next = new Set(current);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  const open = delayed.length - delayed.filter(item => reviewed.has(item.id)).length;

  return (
    <aside className="attention" aria-labelledby="attention-heading">
      <p className="eyebrow">Exceptions</p>
      <h2 id="attention-heading">Needs attention</h2>
      {loading ? (
        <p className="attention-copy">Checking the snapshot for delays…</p>
      ) : delayed.length === 0 ? (
        <p className="attention-copy">No delayed shipments in the snapshot.</p>
      ) : (
        <>
          <p className="attention-copy" aria-live="polite">
            {open === 0 ? "Every delay has been reviewed." : `${open} of ${delayed.length} delays still to review.`}
          </p>
          <ul className="exceptions">
            {delayed.map(item => (
              <li key={item.id} className={reviewed.has(item.id) ? "exception is-reviewed" : "exception"}>
                <span className="shipment-id">{item.id}</span>
                <span className="exception-route">{item.origin} → {item.destination}</span>
                <span className="cell-sub">{item.carrier} · {item.eta ? `revised ETA ${formatArrival(item)}` : "no revised ETA yet"}</span>
                <label className="review-check">
                  <input type="checkbox" checked={reviewed.has(item.id)} onChange={() => toggle(item.id)} />
                  Reviewed
                </label>
              </li>
            ))}
          </ul>
        </>
      )}
      <p className="attention-note">Review marks stay in this tab. Nothing is sent to a carrier.</p>
    </aside>
  );
}
