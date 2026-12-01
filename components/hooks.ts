"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { api } from "@/lib/api";
import type { EventConfig } from "@/lib/types";

export const errorMessage = (error: unknown) =>
  error instanceof Error ? error.message : "Something went wrong.";

/**
 * Loads data now and again every `intervalMs` (skipped while the tab is hidden).
 * Keeps the last good data if a refresh fails. Change `key` to reload from scratch.
 */
export function usePolled<T>(load: () => Promise<T>, intervalMs: number, key = "") {
  const [result, setResult] = useState<{ key: string; data: T } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const loadRef = useRef(load);
  const keyRef = useRef(key);
  const latestRequest = useRef(0);

  useEffect(() => {
    loadRef.current = load;
    keyRef.current = key;
  });

  const refresh = useCallback(async () => {
    const request = ++latestRequest.current;
    const requestKey = keyRef.current;
    try {
      const data = await loadRef.current();
      // Ignore a slow reply that arrives after a newer one.
      if (request !== latestRequest.current) return;
      setResult({ key: requestKey, data });
      setError(null);
    } catch (caught) {
      if (request === latestRequest.current) setError(errorMessage(caught));
    }
  }, []);

  useEffect(() => {
    void refresh();
    if (!intervalMs) return;
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") void refresh();
    }, intervalMs);
    const onVisible = () => {
      if (document.visibilityState === "visible") void refresh();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [refresh, intervalMs, key]);

  const data = result && result.key === key ? result.data : undefined;
  return { data, error, refresh };
}

/** The current time according to the server, ticking every second. null until known. */
export function useServerNow(): number | null {
  const [now, setNow] = useState<number | null>(null);
  const { data: offset } = usePolled(async () => {
    const before = Date.now();
    const server = await api.getServerTime();
    return server.getTime() - (before + Date.now()) / 2;
  }, 60_000);

  useEffect(() => {
    if (offset === undefined) return;
    const tick = () => setNow(Date.now() + offset);
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [offset]);

  return now;
}

export function useEventConfig() {
  return usePolled<EventConfig>(() => api.getEventConfig(), 15_000);
}
