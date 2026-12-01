"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import type { Rubric } from "@/lib/types";
import { usePolled } from "../hooks";
import { Loading, Notice } from "../ui";
import { useAction } from "./useAction";

export function RubricPanel() {
  const { data, error } = usePolled(() => api.getRubric(), 0);
  if (!data) return error ? <Notice tone="error">{error}</Notice> : <Loading />;
  return <RubricForm initial={data} />;
}

function newKey(): string {
  return `criterion_${Date.now().toString(36)}`;
}

function RubricForm({ initial }: { initial: Rubric }) {
  const [rubric, setRubric] = useState(initial);
  const { busy, notice, run } = useAction();

  const total = rubric.criteria.reduce((sum, item) => sum + item.max, 0);
  const invalid =
    rubric.criteria.length === 0 ||
    rubric.criteria.some((item) => !item.label.trim() || !(item.max > 0));

  const update = (key: string, change: { label?: string; max?: number }) =>
    setRubric({
      ...rubric,
      criteria: rubric.criteria.map((item) =>
        item.key === key ? { ...item, ...change } : item,
      ),
    });

  return (
    <form
      className="panel max-w-3xl space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        void run(
          () => api.saveRubric(rubric),
          "Rubric saved. Regrade reports that were already evaluated.",
        );
      }}
    >
      <fieldset className="space-y-2">
        <legend className="eyebrow mb-2">Marking criteria</legend>
        {rubric.criteria.map((item) => (
          <div key={item.key} className="flex gap-2">
            <input
              className="field"
              aria-label="Criterion name"
              value={item.label}
              onChange={(event) => update(item.key, { label: event.target.value })}
            />
            <input
              className="field w-24! shrink-0"
              aria-label={`Maximum marks for ${item.label || "criterion"}`}
              type="number"
              min={1}
              step={1}
              value={item.max || ""}
              onChange={(event) => update(item.key, { max: Number(event.target.value) })}
            />
            <button
              type="button"
              className="btn btn-ghost btn-sm shrink-0"
              aria-label={`Remove ${item.label || "criterion"}`}
              onClick={() =>
                setRubric({
                  ...rubric,
                  criteria: rubric.criteria.filter((other) => other.key !== item.key),
                })
              }
            >
              ✕
            </button>
          </div>
        ))}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() =>
              setRubric({
                ...rubric,
                criteria: [...rubric.criteria, { key: newKey(), label: "", max: 10 }],
              })
            }
          >
            Add criterion
          </button>
          <p className="font-mono text-sm">Total: {total} marks</p>
        </div>
      </fieldset>

      <label className="block">
        <span className="eyebrow">Answer key (never shown to teams)</span>
        <textarea
          className="field mt-1 min-h-64 font-mono text-sm!"
          value={rubric.answer_key}
          onChange={(event) => setRubric({ ...rubric, answer_key: event.target.value })}
        />
      </label>

      {invalid && (
        <Notice tone="error">Every criterion needs a name and marks above zero.</Notice>
      )}
      {notice}
      <button type="submit" className="btn" disabled={busy || invalid}>
        {busy ? "Saving…" : "Save rubric"}
      </button>
    </form>
  );
}
