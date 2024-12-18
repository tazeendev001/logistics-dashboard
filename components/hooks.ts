"use client";

import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { fetchShipmentFeed } from "@/lib/feed";
import { parseQuery, serializeQuery, type ShipmentQuery } from "@/lib/query";
import type { ShipmentFeed } from "@/lib/shipments";

export type FeedState = { status: "loading" } | { status: "error"; message: string } | { status: "ready"; feed: ShipmentFeed };

export function useShipmentFeed(): [FeedState, () => void] {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<FeedState>({ status: "loading" });

  useEffect(() => {
    const controller = new AbortController();
    fetchShipmentFeed(controller.signal).then(
      feed => setState({ status: "ready", feed }),
      (error: unknown) => {
        if (controller.signal.aborted) return;
        setState({ status: "error", message: error instanceof Error ? error.message : "The shipment feed could not be loaded." });
      },
    );
    return () => controller.abort();
  }, [attempt]);

  const retry = useCallback(() => {
    setState({ status: "loading" });
    setAttempt(count => count + 1);
  }, []);

  return [state, retry];
}

/**
 * Filter and sort state lives in React and is mirrored into the URL with replaceState,
 * so links are shareable without adding a history entry per keystroke.
 */
export function useShipmentQuery(): [ShipmentQuery, (patch: Partial<ShipmentQuery>) => void] {
  const params = useSearchParams();
  const [query, setQuery] = useState(() => parseQuery(params));

  useEffect(() => {
    const search = serializeQuery(query);
    if (window.location.search.replace(/^\?/, "") === search) return;
    window.history.replaceState(null, "", search ? `?${search}` : window.location.pathname);
  }, [query]);

  const update = useCallback((patch: Partial<ShipmentQuery>) => setQuery(current => ({ ...current, ...patch })), []);
  return [query, update];
}
