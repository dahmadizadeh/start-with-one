"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { mustBePerson } from "@/lib/person";
import { createClient } from "@/lib/supabase/server";
import { readFeedback } from "@/lib/usage";

export type Said = { ok?: string; error?: string } | null;
const MIN = 8;
const AGAIN = "That didn't work. Please try again.";
const text = (form: FormData, name: string) => String(form.get(name) ?? "").trim();
const origin = async () => (await headers()).get("origin") ?? "";

export async function signUp(_: Said, form: FormData): Promise<Said> {
  const name = text(form, "name").slice(0, 80), email = text(form, "email").toLowerCase(), password = String(form.get("password") ?? "");
  if (!name) return { error: "Add your name." };
  if (password.length < MIN) return { error: `Use at least ${MIN} characters.` };
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { name }, emailRedirectTo: `${await origin()}/confirm` } });
  if (error) {
    console.error("Signing up failed:", error.code);
    return { error: error.code === "weak_password" ? "That password is too easy to guess. Try a longer one." : error.code === "user_already_exists" ? "That email already has a login. Try logging in." : error.status === 429 ? "A lot of people are signing up right now. Please try again in an hour." : AGAIN };
  }
  if (!data.session) return { ok: `Check your email. We sent a link to ${email}. Open it in this browser to finish.` };
  redirect("/app");
}

export async function logIn(_: Said, form: FormData): Promise<Said> {
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email: text(form, "email"), password: String(form.get("password") ?? "") });
  if (error) return { error: error.code === "email_not_confirmed" ? "Open the link in your email first." : error.status === 429 ? "Too many tries. Wait a few minutes." : "That email and password don't match." };
  redirect("/app");
}

/** Off to Google and back to /auth/callback. */
export async function withGoogle(): Promise<void> {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: `${await origin()}/auth/callback`, queryParams: { prompt: "select_account" } } });
  redirect(error || !data.url ? "/login?google=failed" : data.url);
}

/** Links are only used up when someone presses the button, because some email apps open links to check them. */
export async function confirmEmail(_: Said, form: FormData): Promise<Said> {
  const supabase = await createClient(), code = text(form, "code"), hash = text(form, "token_hash");
  const { error } = hash ? await supabase.auth.verifyOtp({ type: "email", token_hash: hash }) : await supabase.auth.exchangeCodeForSession(code);
  if (error) return { error: "Your email may already be confirmed. Try logging in." };
  redirect("/app");
}

/** Says the same thing whether or not the email has a login, so it can't be used to look people up. */
export async function forgot(_: Said, form: FormData): Promise<Said> {
  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(text(form, "email"), { redirectTo: `${await origin()}/reset` });
  if (error) console.error("Password email failed:", error.code);
  return { ok: "If that email has a login, a link is on its way. Open it in this browser." };
}

export async function resetPassword(_: Said, form: FormData): Promise<Said> {
  const password = String(form.get("password") ?? ""), code = text(form, "code"), hash = text(form, "token_hash");
  if (password.length < MIN) return { error: `Use at least ${MIN} characters.` };
  const supabase = await createClient();
  const { error: used } = hash ? await supabase.auth.verifyOtp({ type: "recovery", token_hash: hash }) : await supabase.auth.exchangeCodeForSession(code);
  if (used) return { error: "This link has expired or was already used. Ask for a new one." };
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { error: `${error.code === "weak_password" ? "That password is too easy to guess." : error.code === "same_password" ? "That's your current password." : "That didn't work."} Ask for a new link and try again.` };
  await supabase.auth.signOut({ scope: "others" }); // anyone else using the old password is out
  redirect("/app");
}

export async function logOut(): Promise<void> {
  if (!(await mustBePerson()).preview) await (await createClient()).auth.signOut({ scope: "local" });
  redirect("/");
}

export async function deleteAccount(): Promise<Said> {
  if ((await mustBePerson()).preview) return { error: "This is only a preview, so there's no account to delete." };
  const supabase = await createClient();
  const { error } = await supabase.rpc("delete_my_account");
  if (error) { console.error("Deleting an account failed:", error.code); return { error: AGAIN }; }
  await supabase.auth.signOut({ scope: "local" });
  redirect("/");
}

/** False means it didn't arrive, so the browser keeps their words. */
export async function sendFeedback(raw: unknown): Promise<boolean> {
  const said = readFeedback(raw), person = await mustBePerson();
  if (!said) return false;
  if (person.preview) return true;
  const { data, error } = await (await createClient()).rpc("give_feedback", { kind: said.kind, score: said.score, words: said.text, page: said.page });
  if (error) console.error("Feedback failed:", error.code);
  return data === true;
}

export async function countUseful(): Promise<void> {
  if (!(await mustBePerson()).preview) await (await createClient()).rpc("count_useful");
}
