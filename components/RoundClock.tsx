"use client";

import { formatDateTime } from "@/lib/format";
import { getRoundState } from "@/lib/round";
import type { EventConfig } from "@/lib/types";
import { Countdown } from "./Countdown";
import { useEventConfig, useServerNow } from "./hooks";

/** Countdown to the next change in the round: opening, closing or closed. */
export function RoundClockView({ config, now }: { config: EventConfig; now: number }) {
  const state = getRoundState(config, now);

  if (state === "upcoming") {
    return (
      <Countdown label="Round 01 opens in" remainingMs={Date.parse(config.opens_at!) - now} />
    );
  }
  if (state === "open") {
    return (
      <Countdown label="Submissions close in" remainingMs={Date.parse(config.closes_at!) - now} />
    );
  }
  return (
    <div className="panel">
      <p className="eyebrow">Round 01 status</p>
      <p className="mt-2 font-display text-2xl font-bold uppercase text-accent">
        {state === "closed" ? "Submissions closed" : "Start time to be announced"}
      </p>
      {state === "closed" && (
        <p className="text-ink-2">Closed at {formatDateTime(config.closes_at)}</p>
      )}
    </div>
  );
}

export function RoundClock() {
  const { data: config, error } = useEventConfig();
  const now = useServerNow();

  if (config && now !== null) return <RoundClockView config={config} now={now} />;
  return (
    <div className="panel">
      <p className="eyebrow">Round 01 status</p>
      <p className="mt-2 text-ink-2">
        {error ? "The round timer is unavailable right now." : "Checking the mission clock…"}
      </p>
    </div>
  );
}
