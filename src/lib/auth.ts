import { supabase } from "./supabaseClient";

// Invitado (modo local)
export function loginAsGuest() {
  return { user: { id: "guest", mode: "guest" } };
}

// Google login (lo conectaremos después)
export async function loginWithGoogle() {
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
  });
  if (error) throw error;
  return data;
}

export async function logout() {
  await supabase.auth.signOut();
}
