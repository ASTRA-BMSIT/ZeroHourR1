/**
 * Made-up demo data. None of these teams, people or accounts are real,
 * and these passwords work only in demo mode.
 */
import { DEFAULT_CRITERIA } from "../contract";
import type { Evaluation, EventConfig, Rubric, Submission, Team } from "../types";

export const DEMO_ADMIN = { email: "organiser@demo.test", password: "demo-organiser" };

export const DEMO_TEAM_LOGIN = { email: "asha@demo.test", password: "1XX00DM001" };

export interface MockSubmission extends Submission {
  /** When it entered the grading queue (milliseconds). Drives the simulated grader. */
  queued_at: number;
}

export interface MockState {
  config: EventConfig;
  brief: string;
  rubric: Rubric;
  teams: Team[];
  passwords: Record<string, string>;
  submissions: MockSubmission[];
  evaluations: Evaluation[];
  caseFiles: { name: string; size: number }[];
}

const BRIEF = `## Placeholder case brief

**GHATAK**, an autonomous rescue drone, left its assigned route, recorded unusual readings and lost contact with the ground station.

Organisers: replace this text with the real brief from **Organiser > Case file**.

### Your report should contain

1. The primary technical fault
2. The evidence that supports it
3. A timeline reconstructing the incident
4. Why you ruled out other explanations

| Record | Description |
|---|---|
| Flight telemetry | Placeholder |
| System log | Placeholder |
`;

function breakdown(scores: number[]) {
  return DEFAULT_CRITERIA.map((criterion, index) => ({
    ...criterion,
    score: scores[index],
    comment: "Demo comment.",
  }));
}

export function createSeed(now: number): MockState {
  const iso = (offsetMinutes: number) => new Date(now + offsetMinutes * 60_000).toISOString();

  const names = [
    ["Demo Falcons", "Asha", "asha@demo.test", "1XX00DM001"],
    ["Demo Radar", "Bharat", "bharat@demo.test", "1XX00DM002"],
    ["Demo Vector", "Charu", "charu@demo.test", "1XX00DM003"],
    ["Demo Cipher", "Dev", "dev@demo.test", "1XX00DM004"],
  ];

  const teams: Team[] = names.map(([team_name, leader_name, leader_email], index) => ({
    id: `team-${index + 1}`,
    user_id: `user-${index + 1}`,
    team_name,
    leader_name,
    leader_email,
    members: [leader_name, "Member two", "Member three"],
  }));

  const submission = (id: number, team: number, minutesAgo: number): MockSubmission => ({
    id: `sub-${id}`,
    team_id: `team-${team}`,
    file_path: `team-${team}/${now - minutesAgo * 60_000}.docx`,
    file_name: `team-${team}-report.docx`,
    uploaded_at: iso(-minutesAgo),
    status: "graded",
    queued_at: now - minutesAgo * 60_000,
  });

  const evaluation = (
    id: number,
    scores: number[],
    published: boolean,
    flags: string[] = [],
  ): Evaluation => {
    const total = scores.reduce((sum, score) => sum + score, 0);
    return {
      submission_id: `sub-${id}`,
      ai_score: total,
      breakdown: breakdown(scores),
      feedback: "Demo feedback written by the simulated grader.",
      flags,
      final_score: published ? total : null,
      published,
    };
  };

  return {
    config: { opens_at: iso(-30), closes_at: iso(180) },
    brief: BRIEF,
    rubric: {
      criteria: DEFAULT_CRITERIA,
      answer_key: "Placeholder answer key. Replace before grading real reports.",
    },
    teams,
    passwords: Object.fromEntries(names.map(([, , email, password]) => [email, password])),
    submissions: [submission(1, 2, 22), submission(2, 3, 14), submission(3, 4, 6)],
    evaluations: [
      evaluation(1, [32, 22, 15, 8], true),
      evaluation(2, [36, 24, 14, 7], true),
      evaluation(3, [20, 14, 9, 6], false, ["contains_images"]),
    ],
    caseFiles: [{ name: "placeholder-telemetry.csv", size: 2048 }],
  };
}
