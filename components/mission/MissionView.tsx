"use client";

import Link from "next/link";
import { api } from "@/lib/api";
import { formatDateTime } from "@/lib/format";
import { getRoundState } from "@/lib/round";
import type { Team } from "@/lib/types";
import { useEventConfig, usePolled, useServerNow } from "../hooks";
import { RequireRole } from "../RequireRole";
import { RoundClockView } from "../RoundClock";
import { Loading, Notice, PageHeading } from "../ui";
import { Briefing } from "./Briefing";
import { SubmissionHistory } from "./SubmissionHistory";
import { UploadPanel } from "./UploadPanel";

export function MissionView() {
  return <RequireRole role="team">{({ team }) => <TeamMission team={team} />}</RequireRole>;
}

function TeamMission({ team }: { team: Team }) {
  const { data: config, error: configError } = useEventConfig();
  const now = useServerNow();
  const state = config && now !== null ? getRoundState(config, now) : null;

  const submissions = usePolled(() => api.listTeamSubmissions(team.id), 10_000, team.id);
  const standings = usePolled(() => api.getLeaderboard(), 20_000);
  const standing = standings.data?.find((row) => row.team_name === team.team_name);

  return (
    <div className="shell">
      <PageHeading eyebrow="Round 01 / Operation: Black Box" title={team.team_name}>
        <span className="wrap-anywhere">
          Leader: {team.leader_name}
          {team.members.length > 0 && ` · Members: ${team.members.join(", ")}`}
        </span>
      </PageHeading>

      {configError && !config && (
        <Notice tone="error">Could not load the round times: {configError}</Notice>
      )}
      {state === null && !configError && <Loading label="Synchronising mission clock" />}

      {config && now !== null && state && (
        <div className="grid items-start gap-6 lg:grid-cols-[1.5fr_1fr]">
          <div className="order-2 min-w-0 space-y-6 lg:order-1">
            {state === "open" ? (
              <Briefing />
            ) : (
              <div className="panel">
                <p className="eyebrow">Case file</p>
                <h2 className="mt-2 text-2xl">
                  {state === "closed" ? "The case file is sealed" : "Locked until the round opens"}
                </h2>
                <p className="mt-2 text-ink-2">
                  {state === "upcoming" &&
                    `The brief and mission records unlock at ${formatDateTime(config.opens_at)}. This page updates by itself.`}
                  {state === "unscheduled" &&
                    "Organisers have not set the start time yet. This page updates by itself."}
                  {state === "closed" && "Round 01 is over. Your submissions are listed here."}
                </p>
              </div>
            )}
          </div>

          <aside className="order-1 min-w-0 space-y-6 lg:order-2">
            <RoundClockView config={config} now={now} />
            {standing && (
              <div className="panel">
                <p className="eyebrow">Published result</p>
                <p className="mt-2 font-mono text-3xl font-semibold text-accent">
                  {standing.score}
                </p>
                <p className="text-ink-2">
                  Rank {standing.rank} ·{" "}
                  <Link href="/leaderboard" className="underline hover:text-accent-hi">
                    View leaderboard
                  </Link>
                </p>
              </div>
            )}
            {state === "open" && (
              <UploadPanel
                teamId={team.id}
                hasSubmission={Boolean(submissions.data?.length)}
                onSubmitted={submissions.refresh}
              />
            )}
            <SubmissionHistory submissions={submissions.data} error={submissions.error} />
          </aside>
        </div>
      )}
    </div>
  );
}
