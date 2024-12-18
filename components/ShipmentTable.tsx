import type { SortDir, SortKey } from "@/lib/query";
import { formatArrival, type Shipment } from "@/lib/shipments";
import { StatusBadge } from "./StatusBadge";

const columns: { key: SortKey; label: string }[] = [
  { key: "id", label: "Shipment" },
  { key: "route", label: "Route" },
  { key: "status", label: "Status" },
  { key: "progress", label: "Progress" },
  { key: "eta", label: "Arrival" },
];

type Props = { rows: Shipment[]; loading: boolean; sort: SortKey; dir: SortDir; onSort: (key: SortKey) => void };

export function ShipmentTable({ rows, loading, sort, dir, onSort }: Props) {
  const active = columns.find(column => column.key === sort)!;
  return (
    <div className="table-scroll" role="region" aria-labelledby="shipment-caption" tabIndex={0}>
      <table aria-busy={loading}>
        <caption id="shipment-caption" className="sr-only">
          {loading ? "Loading shipments" : `Shipments sorted by ${active.label.toLowerCase()}, ${dir === "asc" ? "ascending" : "descending"}`}
        </caption>
        <thead>
          <tr>
            {columns.map(column => {
              const isActive = column.key === sort;
              return (
                <th key={column.key} scope="col" aria-sort={isActive ? (dir === "asc" ? "ascending" : "descending") : undefined}>
                  <button type="button" className="sort-button" onClick={() => onSort(column.key)}>
                    {column.label}
                    <span className="sort-mark" aria-hidden="true">{isActive ? (dir === "asc" ? "↑" : "↓") : "↕"}</span>
                  </button>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {loading
            ? [0, 1, 2, 3].map(index => (
                <tr key={index} className="skeleton-row" aria-hidden="true">
                  <td colSpan={columns.length}><span className="skeleton" /></td>
                </tr>
              ))
            : rows.map(item => (
                <tr key={item.id} className={item.status === "Delayed" ? "row-delayed" : undefined}>
                  <th scope="row">
                    <span className="shipment-id">{item.id}</span>
                    <span className="cell-sub">{item.carrier}</span>
                  </th>
                  <td>
                    {item.origin}
                    <span className="route-arrow" aria-hidden="true"> → </span>
                    <span className="sr-only"> to </span>
                    {item.destination}
                  </td>
                  <td><StatusBadge status={item.status} /></td>
                  <td>
                    <div className="progress-cell">
                      <progress max={100} value={item.progress} aria-label={`${item.id} route progress`} />
                      <span>{item.progress}%</span>
                    </div>
                  </td>
                  <td className="arrival">{formatArrival(item)}</td>
                </tr>
              ))}
        </tbody>
      </table>
    </div>
  );
}
