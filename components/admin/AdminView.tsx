"use client";

import { useState } from "react";
import { RequireRole } from "../RequireRole";
import { PageHeading } from "../ui";
import { CasePanel } from "./CasePanel";
import { RoundPanel } from "./RoundPanel";
import { RubricPanel } from "./RubricPanel";
import { SubmissionsPanel } from "./SubmissionsPanel";

const TABS = [
  { id: "submissions", label: "Submissions", Panel: SubmissionsPanel },
  { id: "round", label: "Round times", Panel: RoundPanel },
  { id: "case", label: "Case file", Panel: CasePanel },
  { id: "rubric", label: "Rubric", Panel: RubricPanel },
];

export function AdminView() {
  return <RequireRole role="admin">{() => <AdminTabs />}</RequireRole>;
}

function AdminTabs() {
  const [active, setActive] = useState(TABS[0].id);

  return (
    <div className="shell">
      <PageHeading eyebrow="Command post" title="Organiser console">
        Set the round times, manage the case file, review evaluations and publish scores.
      </PageHeading>

      <div role="tablist" aria-label="Organiser sections" className="mb-6 flex flex-wrap gap-2">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            id={`tab-${tab.id}`}
            aria-selected={active === tab.id}
            aria-controls={`panel-${tab.id}`}
            className={`btn btn-sm ${active === tab.id ? "" : "btn-ghost"}`}
            onClick={() => setActive(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Panels stay mounted so unsaved typing survives switching tabs. */}
      {TABS.map(({ id, Panel }) => (
        <div
          key={id}
          role="tabpanel"
          id={`panel-${id}`}
          aria-labelledby={`tab-${id}`}
          hidden={active !== id}
        >
          <Panel />
        </div>
      ))}
    </div>
  );
}
