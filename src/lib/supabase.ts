import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anon = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

function requireEnv() {
  if (!url || !anon) {
    throw new Error(
      "Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in Netlify env, then redeploy.",
    );
  }
}

export const supabase = createClient(url || "https://example.supabase.co", anon || "public-anon-key");

function rpcError(error: { message?: string; details?: string; hint?: string } | null) {
  if (!error) return "Request failed";
  const parts = [error.message, error.details, error.hint].filter(Boolean);
  return parts.join(" — ") || "Request failed";
}

export type GelliEntry = {
  id: string;
  name: string;
  email: string;
  phone: string;
  created_at: string;
};

export async function submitGuestDetails(input: {
  name: string;
  email: string;
  phone: string;
}) {
  requireEnv();
  const { error } = await supabase.from("gelli40_entries").insert({
    name: input.name,
    email: input.email,
    phone: input.phone,
  });
  if (error) throw new Error(rpcError(error));
}

export async function adminLogin(username: string, password: string) {
  requireEnv();
  const { data, error } = await supabase.rpc("gelli40_admin_login", {
    p_username: username,
    p_password: password,
  });
  if (error) throw new Error(rpcError(error));
  return data as { ok: boolean; username?: string };
}

export async function listEntries(username: string, password: string) {
  requireEnv();
  const { data, error } = await supabase.rpc("gelli40_list_entries", {
    p_username: username,
    p_password: password,
  });
  if (error) throw new Error(rpcError(error));
  return (data ?? []) as GelliEntry[];
}

export async function changeAdminPassword(
  username: string,
  oldPassword: string,
  newPassword: string,
) {
  requireEnv();
  const { data, error } = await supabase.rpc("gelli40_change_password", {
    p_username: username,
    p_old_password: oldPassword,
    p_new_password: newPassword,
  });
  if (error) throw new Error(rpcError(error));
  return data as { ok: boolean; error?: string };
}
