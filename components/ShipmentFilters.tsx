import type { ShipmentQuery, StatusFilter } from "@/lib/query";
import { SHIPMENT_STATUSES, type ShipmentStatus } from "@/lib/shipments";

type Props = {
  query: ShipmentQuery;
  /** Matches per status for the current search, so each option shows what selecting it would leave. */
  counts: Record<ShipmentStatus, number>;
  onChange: (patch: Partial<ShipmentQuery>) => void;
};

export function ShipmentFilters({ query, counts, onChange }: Props) {
  const total = SHIPMENT_STATUSES.reduce((sum, status) => sum + counts[status], 0);
  const options: { value: StatusFilter; label: string; count: number }[] = [
    { value: "all", label: "All", count: total },
    ...SHIPMENT_STATUSES.map(status => ({ value: status, label: status, count: counts[status] })),
  ];
  return (
    <div className="filters">
      <div className="search-field">
        <label htmlFor="shipment-search">Search</label>
        <input
          id="shipment-search"
          type="search"
          value={query.q}
          onChange={event => onChange({ q: event.target.value })}
          placeholder="ID, city or carrier"
          autoComplete="off"
        />
      </div>
      <fieldset className="status-filter">
        <legend>Status</legend>
        <div className="chips">
          {options.map(option => (
            <label key={option.value} className="chip">
              <input
                type="radio"
                name="status"
                value={option.value}
                checked={query.status === option.value}
                onChange={() => onChange({ status: option.value })}
              />
              <span>{option.label}</span>
              <span className="chip-count" aria-label={`${option.count} shipments`}>{option.count}</span>
            </label>
          ))}
        </div>
      </fieldset>
    </div>
  );
}
