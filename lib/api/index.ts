/** Chooses the backend. See .env.example for the rules. */
import { mockClient } from "../mock/mock-client";
import type { DataClient } from "./client";
import { supabaseClient } from "./supabase-client";

export type DataMode = "mock" | "supabase" | "unconfigured";

// Next.js inlines NEXT_PUBLIC_ variables only when they are written out in full like this.
const configured = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
);
const flag = process.env.NEXT_PUBLIC_USE_MOCK;

function chooseMode(): DataMode {
  if (flag === "true") return "mock";
  if (configured) return "supabase";
  // A production build never falls back to demo data by accident.
  if (flag !== "false" && process.env.NODE_ENV === "development") return "mock";
  return "unconfigured";
}

export const dataMode = chooseMode();

// In "unconfigured" mode the Supabase client throws a clear error on first use.
export const api: DataClient = dataMode === "mock" ? mockClient : supabaseClient;

export type { AdminSubmission, CaseFile, DataClient, Viewer } from "./client";
