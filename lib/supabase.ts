import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/** Browser client. Uses only the public anon key; Row Level Security protects the data. */
let client: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient {
  if (client) return client;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) {
    throw new Error("Supabase is not configured.");
  }
  client = createClient(url, anonKey);
  return client;
}
