import type { AgentLifecycleRecord, UserContextState } from "./types";

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;

export function isSupabaseConfigured(): boolean {
  return Boolean(SUPABASE_URL && SUPABASE_KEY);
}

async function sbFetch(path: string, init?: RequestInit) {
  if (!SUPABASE_URL || !SUPABASE_KEY) return null;
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${SUPABASE_KEY}`,
      "Content-Type": "application/json",
      Prefer: "return=representation",
      ...(init?.headers ?? {}),
    },
    cache: "no-store",
  });
  if (!res.ok) return null;
  return res.json();
}

export async function loadStateFromSupabase(): Promise<UserContextState | null> {
  const rows = (await sbFetch("swarm_state?id=eq.default_user&select=state_json")) as
    | Array<{ state_json: UserContextState }>
    | null;
  return rows?.[0]?.state_json ?? null;
}

export async function saveStateToSupabase(state: UserContextState): Promise<void> {
  if (!isSupabaseConfigured()) return;
  await sbFetch("swarm_state", {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates" },
    body: JSON.stringify({
      id: "default_user",
      state_json: state,
      updated_at: new Date().toISOString(),
    }),
  });
}

export async function saveAgentsToSupabase(agents: AgentLifecycleRecord[]): Promise<void> {
  if (!isSupabaseConfigured()) return;
  await sbFetch("agent_lifecycle", {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates" },
    body: JSON.stringify(agents),
  });
}
