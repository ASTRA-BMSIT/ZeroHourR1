/**
 * Everything the pages need from a backend. Pages call only this interface,
 * so the demo data and Supabase are interchangeable.
 */
import type {
  Evaluation,
  EventConfig,
  LeaderboardRow,
  Rubric,
  Submission,
  Team,
} from "../types";

export type Viewer =
  | { role: "admin"; email: string }
  | { role: "team"; email: string; team: Team };

export interface CaseFile {
  name: string;
  size: number | null;
}

export interface AdminSubmission extends Submission {
  team: Pick<Team, "id" | "team_name" | "leader_name">;
  evaluation: Evaluation | null;
}

export interface DataClient {
  // Sign-in
  signIn(email: string, password: string): Promise<Viewer>;
  signOut(): Promise<void>;
  getViewer(): Promise<Viewer | null>;

  // Public
  getServerTime(): Promise<Date>;
  getEventConfig(): Promise<EventConfig>;
  getLeaderboard(): Promise<LeaderboardRow[]>;

  // Team
  /** null while the round is not open. */
  getMissionBrief(): Promise<string | null>;
  listCaseFiles(): Promise<CaseFile[]>;
  getCaseFileUrl(name: string): Promise<string>;
  /** Newest first. */
  listTeamSubmissions(teamId: string): Promise<Submission[]>;
  submitReport(teamId: string, file: File): Promise<void>;

  // Organiser
  saveEventConfig(config: EventConfig): Promise<void>;
  getBriefForEditing(): Promise<string>;
  saveBrief(markdown: string): Promise<void>;
  uploadCaseFile(file: File): Promise<void>;
  deleteCaseFile(name: string): Promise<void>;
  getRubric(): Promise<Rubric>;
  saveRubric(rubric: Rubric): Promise<void>;
  /** Newest first. */
  listAllSubmissions(): Promise<AdminSubmission[]>;
  getSubmissionUrl(filePath: string): Promise<string>;
  saveEvaluation(
    submissionId: string,
    change: { final_score: number | null; published: boolean },
  ): Promise<void>;
  /** Queues the report again and withdraws its published score. */
  regrade(submissionId: string): Promise<void>;
}
