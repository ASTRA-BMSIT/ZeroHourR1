"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import { formatDateTime, fromIstInput, toIstInput } from "@/lib/format";
import { getRoundState } from "@/lib/round";
import type { EventConfig } from "@/lib/types";
import { useEventConfig, useServerNow } from "../hooks";
import { Loading, Notice, Pill } from "../ui";
import { useAction } from "./useAction";

export function RoundPanel() {
  const { data: config, error, refresh } = useEventConfig();
  const now = useServerNow();
  // Held here so the confirmation survives the form resetting after a save.
  const { busy, notice, run } = useAction();

  if (!config) {
    return error ? <Notice tone="error">{error}</Notice> : <Loading />;
  }
  const state = now === null ? null : getRoundState(config, now);

  async function save(next: EventConfig) {
    if (await run(() => api.saveEventConfig(next), "Round times saved.")) await refresh();
  }

  return (
    <section className="panel max-w-xl space-y-4">
      <p className="eyebrow">
        Currently {state && <Pill tone={state === "open" ? "good" : "neutral"}>{state}</Pill>}
      </p>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 font-mono text-sm">
        <dt className="text-ink-2">Opens</dt>
        <dd>{formatDateTime(config.opens_at)}</dd>
        <dt className="text-ink-2">Closes</dt>
        <dd>{formatDateTime(config.closes_at)}</dd>
      </dl>
      {/* The key resets the form when the saved times change. */}
      <RoundForm
        key={`${config.opens_at}|${config.closes_at}`}
        config={config}
        busy={busy}
        onSave={save}
      />
      {notice}
    </section>
  );
}

function RoundForm({
  config,
  busy,
  onSave,
}: {
  config: EventConfig;
  busy: boolean;
  onSave: (next: EventConfig) => Promise<void>;
}) {
  const [opens, setOpens] = useState(toIstInput(config.opens_at));
  const [closes, setCloses] = useState(toIstInput(config.closes_at));

  const invalid = Boolean(opens && closes && closes <= opens);

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        void onSave({ opens_at: fromIstInput(opens), closes_at: fromIstInput(closes) });
      }}
    >
      <label className="block">
        <span className="eyebrow">Opens (IST)</span>
        <input
          type="datetime-local"
          className="field mt-1"
          value={opens}
          onChange={(event) => setOpens(event.target.value)}
        />
      </label>
      <label className="block">
        <span className="eyebrow">Closes (IST)</span>
        <input
          type="datetime-local"
          className="field mt-1"
          value={closes}
          onChange={(event) => setCloses(event.target.value)}
        />
      </label>
      {invalid && <Notice tone="error">The closing time must be after the opening time.</Notice>}
      <button type="submit" className="btn" disabled={busy || invalid}>
        {busy ? "Saving…" : "Save round times"}
      </button>
    </form>
  );
}
