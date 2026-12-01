/** Constants that the website, import script and grader must agree on. */
import type { Criterion } from "./types";

export const BUCKETS = {
  submissions: "submissions",
  caseFiles: "case-files",
} as const;

export const MAX_REPORT_BYTES = 10 * 1024 * 1024;

export const DOCX_MIME =
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

export const DEFAULT_CRITERIA: Criterion[] = [
  { key: "fault", label: "Primary fault identified", max: 40 },
  { key: "evidence", label: "Evidence", max: 30 },
  { key: "reconstruction", label: "Incident reconstruction", max: 20 },
  { key: "clarity", label: "Clarity", max: 10 },
];

export const FLAG_LABELS: Record<string, string> = {
  prompt_injection: "Instructions aimed at the grader",
  hidden_text: "Hidden text",
  contains_images: "Contains images the model did not read",
  empty: "Empty or near-empty report",
  over_length: "Too long, only partly read",
  grading_failed: "Grading failed",
};
