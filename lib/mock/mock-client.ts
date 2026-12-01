/**
 * Demo DataClient. Data lives in this browser only (localStorage), so the whole flow
 * can be tried before the backend exists. A pretend grader scores uploads after a few seconds.
 */
import type { DataClient, Viewer } from "../api/client";
import { getRoundState } from "../round";
import type { Evaluation } from "../types";
import { createSeed, DEMO_ADMIN, type MockState, type MockSubmission } from "./seed";

const STATE_KEY = "astra-demo-state-v1";
const SESSION_KEY = "astra-demo-session";
const GRADING_AFTER_MS = 5_000;
const GRADED_AFTER_MS = 15_000;

const uploadedFiles = new Map<string, Blob>();
let memory: MockState | null = null;

function save(state: MockState) {
  memory = state;
  try {
    localStorage.setItem(STATE_KEY, JSON.stringify(state));
  } catch {
    // Storage blocked: keep the data in memory for this tab.
  }
}

function load(): MockState {
  let state: MockState | null = null;
  try {
    const stored = localStorage.getItem(STATE_KEY);
    if (stored) state = JSON.parse(stored) as MockState;
  } catch {
    state = null;
  }
  state ??= memory ?? createSeed(Date.now());
  runPretendGrader(state);
  save(state);
  return state;
}

export function resetDemoData() {
  memory = null;
  uploadedFiles.clear();
  try {
    localStorage.removeItem(STATE_KEY);
    sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // Nothing stored.
  }
}

function runPretendGrader(state: MockState) {
  const now = Date.now();
  for (const submission of state.submissions) {
    if (submission.status !== "pending" && submission.status !== "grading") continue;
    const age = now - submission.queued_at;
    if (age >= GRADED_AFTER_MS) {
      submission.status = "graded";
      replaceEvaluation(state, pretendEvaluation(state, submission));
    } else if (age >= GRADING_AFTER_MS) {
      submission.status = "grading";
    }
  }
}

function pretendEvaluation(state: MockState, submission: MockSubmission): Evaluation {
  const seed = [...submission.id].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  const breakdown = state.rubric.criteria.map((criterion, index) => ({
    ...criterion,
    score: Math.round(criterion.max * (0.5 + (((seed + index * 7) % 45) / 100))),
    comment: "Demo comment. The real grader explains each score here.",
  }));
  return {
    submission_id: submission.id,
    ai_score: breakdown.reduce((sum, item) => sum + item.score, 0),
    breakdown,
    feedback: "Demo score. No model has read this report.",
    flags: [],
    final_score: null,
    published: false,
  };
}

function replaceEvaluation(state: MockState, evaluation: Evaluation) {
  state.evaluations = state.evaluations.filter(
    (item) => item.submission_id !== evaluation.submission_id,
  );
  state.evaluations.push(evaluation);
}

function viewerFor(state: MockState, email: string): Viewer | null {
  if (email === DEMO_ADMIN.email) return { role: "admin", email };
  const team = state.teams.find((item) => item.leader_email === email);
  return team ? { role: "team", email, team } : null;
}

function currentViewer(): Viewer | null {
  let email: string | null = null;
  try {
    email = sessionStorage.getItem(SESSION_KEY);
  } catch {
    email = null;
  }
  return email ? viewerFor(load(), email) : null;
}

function requireAdmin(): MockState {
  if (currentViewer()?.role !== "admin") throw new Error("Organiser sign-in required.");
  return load();
}

const isOpen = (state: MockState) => getRoundState(state.config, Date.now()) === "open";

function placeholderUrl(text: string): string {
  return URL.createObjectURL(new Blob([text], { type: "text/plain" }));
}

export const mockClient: DataClient = {
  async signIn(email, password) {
    const state = load();
    const address = email.trim().toLowerCase();
    const expected =
      address === DEMO_ADMIN.email ? DEMO_ADMIN.password : state.passwords[address];
    const viewer = viewerFor(state, address);
    if (!viewer || expected !== password) throw new Error("Email or password is incorrect.");
    try {
      sessionStorage.setItem(SESSION_KEY, address);
    } catch {
      throw new Error("This browser is blocking storage, so demo sign-in cannot work.");
    }
    return viewer;
  },

  async signOut() {
    try {
      sessionStorage.removeItem(SESSION_KEY);
    } catch {
      // Nothing stored.
    }
  },

  async getViewer() {
    return currentViewer();
  },

  async getServerTime() {
    return new Date();
  },

  async getEventConfig() {
    return load().config;
  },

  async getLeaderboard() {
    const state = load();
    const rows = state.teams.flatMap((team) => {
      const latest = state.submissions
        .filter((item) => item.team_id === team.id)
        .sort((a, b) => b.uploaded_at.localeCompare(a.uploaded_at))
        .map((submission) => ({
          submission,
          evaluation: state.evaluations.find(
            (item) => item.submission_id === submission.id && item.published,
          ),
        }))
        .find((item) => item.evaluation);
      if (!latest?.evaluation || latest.evaluation.final_score === null) return [];
      return [
        {
          team_name: team.team_name,
          score: latest.evaluation.final_score,
          submitted_at: latest.submission.uploaded_at,
        },
      ];
    });
    return rows
      .sort((a, b) => b.score - a.score || a.submitted_at.localeCompare(b.submitted_at))
      .map((row, index) => ({ rank: index + 1, ...row }));
  },

  async getMissionBrief() {
    const state = load();
    return currentViewer() && isOpen(state) ? state.brief : null;
  },

  async listCaseFiles() {
    const state = load();
    const viewer = currentViewer();
    return viewer?.role === "admin" || (viewer && isOpen(state)) ? state.caseFiles : [];
  },

  async getCaseFileUrl(name) {
    const file = uploadedFiles.get(`case/${name}`);
    return file
      ? URL.createObjectURL(file)
      : placeholderUrl(`Demo placeholder for ${name}. The real file comes from the backend.`);
  },

  async listTeamSubmissions(teamId) {
    return load()
      .submissions.filter((item) => item.team_id === teamId)
      .sort((a, b) => b.uploaded_at.localeCompare(a.uploaded_at));
  },

  async submitReport(teamId, file) {
    const viewer = currentViewer();
    if (viewer?.role !== "team" || viewer.team.id !== teamId) {
      throw new Error("Please sign in again.");
    }
    const state = load();
    if (!isOpen(state)) throw new Error("Submissions are closed.");
    const now = Date.now();
    const path = `${teamId}/${now}.docx`;
    uploadedFiles.set(path, file);
    state.submissions.push({
      id: `sub-${now}`,
      team_id: teamId,
      file_path: path,
      file_name: file.name,
      uploaded_at: new Date(now).toISOString(),
      status: "pending",
      queued_at: now,
    });
    save(state);
  },

  async saveEventConfig(config) {
    const state = requireAdmin();
    state.config = config;
    save(state);
  },

  async getBriefForEditing() {
    return requireAdmin().brief;
  },

  async saveBrief(markdown) {
    const state = requireAdmin();
    state.brief = markdown;
    save(state);
  },

  async uploadCaseFile(file) {
    const state = requireAdmin();
    uploadedFiles.set(`case/${file.name}`, file);
    state.caseFiles = state.caseFiles.filter((item) => item.name !== file.name);
    state.caseFiles.push({ name: file.name, size: file.size });
    save(state);
  },

  async deleteCaseFile(name) {
    const state = requireAdmin();
    state.caseFiles = state.caseFiles.filter((item) => item.name !== name);
    save(state);
  },

  async getRubric() {
    return requireAdmin().rubric;
  },

  async saveRubric(rubric) {
    const state = requireAdmin();
    state.rubric = rubric;
    save(state);
  },

  async listAllSubmissions() {
    const state = requireAdmin();
    return [...state.submissions]
      .sort((a, b) => b.uploaded_at.localeCompare(a.uploaded_at))
      .map((submission) => ({
        ...submission,
        team: state.teams.find((team) => team.id === submission.team_id)!,
        evaluation:
          state.evaluations.find((item) => item.submission_id === submission.id) ?? null,
      }));
  },

  async getSubmissionUrl(filePath) {
    const file = uploadedFiles.get(filePath);
    return file
      ? URL.createObjectURL(file)
      : placeholderUrl("Demo mode keeps uploaded files only until the page is reloaded.");
  },

  async saveEvaluation(submissionId, change) {
    const state = requireAdmin();
    const existing = state.evaluations.find((item) => item.submission_id === submissionId);
    replaceEvaluation(state, {
      ...(existing ?? {
        submission_id: submissionId,
        ai_score: null,
        breakdown: null,
        feedback: null,
        flags: [],
      }),
      ...change,
    });
    save(state);
  },

  async regrade(submissionId) {
    const state = requireAdmin();
    const submission = state.submissions.find((item) => item.id === submissionId);
    if (!submission) throw new Error("Submission not found.");
    submission.status = "pending";
    submission.queued_at = Date.now();
    state.evaluations = state.evaluations.filter((item) => item.submission_id !== submissionId);
    save(state);
  },
};
