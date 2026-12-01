/** DataClient backed by Supabase. The names used here are the contract in INTEGRATION.md. */
import { BUCKETS, DEFAULT_CRITERIA, DOCX_MIME } from "../contract";
import { getSupabase } from "../supabase";
import type { Evaluation, LeaderboardRow, Submission, Team } from "../types";
import type { AdminSubmission, DataClient, Viewer } from "./client";

const LINK_SECONDS = 300;

function check<T>(result: { data: T; error: { message: string } | null }): T {
  if (result.error) throw new Error(result.error.message);
  return result.data;
}

async function getViewer(): Promise<Viewer | null> {
  const db = getSupabase();
  const { data, error } = await db.auth.getSession();
  if (error) throw new Error(error.message);
  const user = data.session?.user;
  if (!user) return null;
  const email = user.email ?? "";

  const admin = check(
    await db.from("admins").select("user_id").eq("user_id", user.id).maybeSingle(),
  );
  if (admin) return { role: "admin", email };

  const team = check(
    await db.from("teams").select("*").eq("user_id", user.id).maybeSingle(),
  ) as Team | null;
  return team ? { role: "team", email, team } : null;
}

async function signedUrl(bucket: string, path: string, downloadAs?: string): Promise<string> {
  const data = check(
    await getSupabase()
      .storage.from(bucket)
      .createSignedUrl(path, LINK_SECONDS, { download: downloadAs ?? true }),
  );
  if (!data) throw new Error("Could not create a download link.");
  return data.signedUrl;
}

/** PostgREST returns a one-to-one join as an object and a one-to-many join as an array. */
function one<T>(value: T | T[] | null | undefined): T | null {
  if (Array.isArray(value)) return value[0] ?? null;
  return value ?? null;
}

const toNumber = (value: unknown) => (value === null || value === undefined ? null : Number(value));

export const supabaseClient: DataClient = {
  async signIn(email, password) {
    const db = getSupabase();
    const { error } = await db.auth.signInWithPassword({ email, password });
    if (error) {
      throw new Error(
        error.message === "Invalid login credentials"
          ? "Email or password is incorrect."
          : error.message,
      );
    }
    const viewer = await getViewer();
    if (!viewer) {
      await db.auth.signOut();
      throw new Error("This account is not linked to a team. Ask an organiser for help.");
    }
    return viewer;
  },

  async signOut() {
    // "local" signs out this browser only.
    const { error } = await getSupabase().auth.signOut({ scope: "local" });
    if (error) throw new Error(error.message);
  },

  getViewer,

  async getServerTime() {
    const data = check(await getSupabase().rpc("get_server_time"));
    return new Date(data as string);
  },

  async getEventConfig() {
    const data = check(
      await getSupabase().from("event_config").select("opens_at, closes_at").limit(1).maybeSingle(),
    );
    return { opens_at: data?.opens_at ?? null, closes_at: data?.closes_at ?? null };
  },

  async getLeaderboard() {
    const data = check(
      await getSupabase()
        .from("leaderboard")
        .select("rank, team_name, score, submitted_at")
        .order("rank"),
    );
    return ((data ?? []) as LeaderboardRow[]).map((row) => ({
      ...row,
      rank: Number(row.rank),
      score: Number(row.score),
    }));
  },

  async getMissionBrief() {
    const data = check(await getSupabase().rpc("get_mission"));
    return (data as string | null) ?? null;
  },

  async listCaseFiles() {
    const data = check(
      await getSupabase()
        .storage.from(BUCKETS.caseFiles)
        .list("", { limit: 100, sortBy: { column: "name", order: "asc" } }),
    );
    return (data ?? [])
      .filter((item) => item.id && !item.name.startsWith("."))
      .map((item) => ({ name: item.name, size: toNumber(item.metadata?.size) }));
  },

  getCaseFileUrl(name) {
    return signedUrl(BUCKETS.caseFiles, name);
  },

  async listTeamSubmissions(teamId) {
    const data = check(
      await getSupabase()
        .from("submissions")
        .select("*")
        .eq("team_id", teamId)
        .order("uploaded_at", { ascending: false }),
    );
    return (data ?? []) as Submission[];
  },

  async submitReport(teamId, file) {
    const db = getSupabase();
    const path = `${teamId}/${Date.now()}.docx`;
    check(
      await db.storage
        .from(BUCKETS.submissions)
        .upload(path, file, { contentType: DOCX_MIME, upsert: false }),
    );
    check(await db.rpc("submit_report", { file_path: path, file_name: file.name }));
  },

  async saveEventConfig(config) {
    check(await getSupabase().from("event_config").upsert({ id: 1, ...config }));
  },

  async getBriefForEditing() {
    const data = check(
      await getSupabase().from("mission_brief").select("brief_md").limit(1).maybeSingle(),
    );
    return data?.brief_md ?? "";
  },

  async saveBrief(markdown) {
    check(await getSupabase().from("mission_brief").upsert({ id: 1, brief_md: markdown }));
  },

  async uploadCaseFile(file) {
    // Storage keys reject some characters, so keep names simple.
    const name = file.name.replace(/[^A-Za-z0-9._ -]+/g, "_").replace(/^\.+/, "") || "file";
    check(
      await getSupabase().storage.from(BUCKETS.caseFiles).upload(name, file, { upsert: true }),
    );
  },

  async deleteCaseFile(name) {
    const removed = check(await getSupabase().storage.from(BUCKETS.caseFiles).remove([name]));
    // Storage reports success with an empty list when a security rule blocks the delete.
    if (!removed?.length) throw new Error("The file was not deleted. Check storage permissions.");
  },

  async getRubric() {
    const data = check(
      await getSupabase().from("rubric").select("criteria, answer_key").limit(1).maybeSingle(),
    );
    return {
      criteria: data?.criteria ?? DEFAULT_CRITERIA,
      answer_key: data?.answer_key ?? "",
    };
  },

  async saveRubric(rubric) {
    check(await getSupabase().from("rubric").upsert({ id: 1, ...rubric }));
  },

  async listAllSubmissions() {
    const data = check(
      await getSupabase()
        .from("submissions")
        .select("*, teams(id, team_name, leader_name), evaluations(*)")
        .order("uploaded_at", { ascending: false }),
    );
    type Joined = Submission & {
      teams: AdminSubmission["team"] | AdminSubmission["team"][];
      evaluations: Evaluation | Evaluation[] | null;
    };
    return ((data ?? []) as Joined[]).map(({ teams, evaluations, ...submission }) => {
      const evaluation = one(evaluations);
      return {
        ...submission,
        team: one(teams) ?? { id: submission.team_id, team_name: "Unknown team", leader_name: "" },
        evaluation: evaluation && {
          ...evaluation,
          ai_score: toNumber(evaluation.ai_score),
          final_score: toNumber(evaluation.final_score),
          flags: evaluation.flags ?? [],
        },
      };
    });
  },

  getSubmissionUrl(filePath) {
    return signedUrl(BUCKETS.submissions, filePath);
  },

  async saveEvaluation(submissionId, change) {
    check(
      await getSupabase()
        .from("evaluations")
        .upsert({ submission_id: submissionId, ...change }, { onConflict: "submission_id" }),
    );
  },

  async regrade(submissionId) {
    check(await getSupabase().rpc("regrade", { submission_id: submissionId }));
  },
};
