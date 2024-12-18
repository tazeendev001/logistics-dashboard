# Freightline dispatch board

A small logistics dashboard built with Next.js 16 and React 19. It shows a queue of road-freight shipments between UK depots and lets a dispatcher search, filter, sort, export and work through delays.

All twelve shipments are synthetic and frozen at a snapshot time of 12 March 2026, 08:00 UTC. Nothing connects to a carrier, and no locations or delivery metrics are real. The project is a front-end exercise: it is about how a dispatch view should behave, not about tracking freight.

![Desktop dispatch board with all twelve sample shipments](docs/screenshots/dashboard-desktop.png)

## What it does

- **Search** matches shipment ID, origin, destination and carrier, ignoring case.
- **Status filter**: All, In transit, Delayed or Delivered. Each option shows how many rows the current search would leave.
- **Sorting**: click any column header, and click again to reverse. Sorting by status puts delays first. Shipments with no ETA always sink to the bottom.
- **URL state**: search, status and sort are kept in the query string, so a view like `/?q=london&sort=progress&dir=desc` can be bookmarked or shared. Default values are left out of the URL.
- **Summary strip** for the current view: shipments in view, in transit with average route progress, delayed with how many still lack a revised ETA, and the next arrival.
- **Needs attention** lists each delayed shipment with a "Reviewed" checkbox. These marks last only for the browser tab.
- **CSV export** of the visible rows, in the current order, with RFC 4180 quoting.
- **Loading, error and empty states**: skeleton rows while the feed loads, an error panel with a retry button, and a "Clear filters" action when nothing matches.

| Filtered and sorted (`?q=london&sort=progress&dir=desc`) | Mobile (390 px) |
| --- | --- |
| ![Board filtered to London routes sorted by progress](docs/screenshots/dashboard-filtered.png) | <img src="docs/screenshots/dashboard-mobile.png" alt="Mobile layout of the dispatch board" width="260"> |

## Running it

You need Node 22 (see `.nvmrc`).

```sh
npm ci
npm run dev        # http://localhost:3000
```

Or run the production build in Docker:

```sh
docker build -t freightline .
docker run --rm -p 3000:3000 freightline
```

The image runs the Next standalone server as the unprivileged `node` user.

Other scripts:

| Command | What it does |
| --- | --- |
| `npm test` | Vitest suite (lib logic, API route and components on jsdom) |
| `npm run lint` | ESLint with the Next core-web-vitals and TypeScript configs |
| `npm run build` | Production build (standalone output) |

## How it fits together

```mermaid
flowchart LR
  data["lib/shipments.ts<br/>typed sample data"] --> api["GET /api/shipments<br/>(static route)"]
  api -->|fetch + shape check<br/>lib/feed.ts| feed["useShipmentFeed<br/>loading / error / ready"]
  url["URL query string"] <-->|parseQuery / serializeQuery| q["useShipmentQuery"]
  feed --> dash["Dashboard"]
  q --> dash
  dash -->|applyQuery<br/>lib/query.ts| table["ShipmentTable"]
  dash -->|summarize<br/>lib/stats.ts| stats["SummaryStats"]
  dash --> panel["AttentionPanel"]
  dash -->|lib/csv.ts| csv["CSV download"]
```

- `lib/` holds plain, framework-free functions for searching, filtering, sorting, URL parsing, stats and CSV. Most of the tests target this layer.
- `app/api/shipments/route.ts` serves the snapshot as JSON. The page fetches it like a real feed would, so the loading and error states are exercised. To use a real backend, replace this route and keep the `ShipmentFeed` shape.
- `components/hooks.ts` keeps filter state in React and copies it to the URL with `history.replaceState`. Typing in search updates the link without adding a history entry for every keystroke.
- The page shell (masthead, intro, footer) is a server component. Only the board itself runs on the client.

Example response, captured from the Docker image:

```http
GET /api/shipments

200 OK
content-type: application/json

{
  "asOf": "2026-03-12T08:00:00Z",
  "shipments": [
    { "id": "DEMO-1052", "origin": "Glasgow", "destination": "Manchester", "carrier": "Demo Freight C",
      "status": "In transit", "progress": 18, "eta": "2026-03-12T19:10:00Z" },
    ...
  ]
}
```

`eta` is the planned arrival for shipments in transit, the actual arrival for delivered ones, and `null` for a delay that has no revised time yet.

## Design notes

- **Look**: warm "manifest paper" background, an ink masthead with a hazard-tape rule, and safety orange used only for delays. Archivo is used for text and IBM Plex Mono for IDs, times and labels. Fonts are self-hosted at build time by `next/font`, so the browser never calls Google.
- **Accessibility**: real table semantics with row headers, `aria-sort` on the active column, sort controls that are buttons, a status filter built as a radio group, a visible search label, a keyboard-focusable scroll region for the table on narrow screens, a skip link, and a polite live region for the result count. Status is always written out, never shown by colour alone.
- **Times** are formatted in UTC so server and client render the same text.

## Limitations

- The data is a fixed sample with no pagination or server-side filtering, which is fine for twelve rows. A real feed would need both, plus request cancellation on filter changes.
- "Reviewed" marks are not saved anywhere.
- There are no end-to-end browser tests. Behaviour is covered by Vitest and Testing Library on jsdom.

## License

MIT, see [LICENSE](LICENSE).
