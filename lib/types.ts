/**
 * SHARED CONTRACT between the website and the backend (plan.md, section 4).
 * Field names match the database columns exactly. Tell your teammate before changing them.
 * Details for the backend are in INTEGRATION.md.
 */

export type SubmissionStatus = "pending" | "grading" | "graded" | "failed";

export interface Team {
  id: string;
  user_id: string;
  team_name: string;
  leader_name: string;
  leader_email: string;
  members: string[];
}

export interface EventConfig {
  /** ISO 8601 timestamps. null means "not scheduled yet". */
  opens_at: string | null;
  closes_at: string | null;
}

export interface Criterion {
  key: string;
  label: string;
  max: number;
}

export interface Rubric {
  criteria: Criterion[];
  answer_key: string;
}

export interface Submission {
  id: string;
  team_id: string;
  file_path: string;
  file_name: string;
  uploaded_at: string;
  status: SubmissionStatus;
}

/** One entry of evaluations.breakdown (jsonb array), written by the grader. */
export interface CriterionScore {
  key: string;
  label: string;
  max: number;
  score: number;
  comment: string;
}

export interface Evaluation {
  submission_id: string;
  ai_score: number | null;
  breakdown: CriterionScore[] | null;
  feedback: string | null;
  /** Codes from FLAG_LABELS in lib/contract.ts. Unknown codes are shown as written. */
  flags: string[];
  final_score: number | null;
  published: boolean;
}

export interface LeaderboardRow {
  rank: number;
  team_name: string;
  score: number;
  submitted_at: string;
}
