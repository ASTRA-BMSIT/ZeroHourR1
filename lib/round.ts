import type { EventConfig } from "./types";

export type RoundState = "unscheduled" | "upcoming" | "open" | "closed";

/**
 * Open means: opens_at <= now < closes_at, with both set.
 * The database must apply the same rule; this copy only controls what is displayed.
 */
export function getRoundState(config: EventConfig, now: number): RoundState {
  if (!config.opens_at || !config.closes_at) return "unscheduled";
  if (now < Date.parse(config.opens_at)) return "upcoming";
  if (now < Date.parse(config.closes_at)) return "open";
  return "closed";
}
