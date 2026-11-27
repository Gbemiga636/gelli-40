import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anon = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

if (!url || !anon) {
  console.warn("Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY");
}

export const supabase = createClient(url || "", anon || "");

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
  const { error } = await supabase.from("gelli40_entries").insert({
    name: input.name,
    email: input.email,
    phone: input.phone,
  });
  if (error) throw error;
}

export async function adminLogin(username: string, password: string) {
  const { data, error } = await supabase.rpc("gelli40_admin_login", {
    p_username: username,
    p_password: password,
  });
  if (error) throw error;
  return data as { ok: boolean; username?: string };
}

export async function listEntries(username: string, password: string) {
  const { data, error } = await supabase.rpc("gelli40_list_entries", {
    p_username: username,
    p_password: password,
  });
  if (error) throw error;
  return (data ?? []) as GelliEntry[];
}

export async function changeAdminPassword(
  username: string,
  oldPassword: string,
  newPassword: string,
) {
  const { data, error } = await supabase.rpc("gelli40_change_password", {
    p_username: username,
    p_old_password: oldPassword,
    p_new_password: newPassword,
  });
  if (error) throw error;
  return data as { ok: boolean; error?: string };
}
