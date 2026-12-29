"use server";

import { refresh } from "next/cache";
import { getPerson } from "@/lib/person";
import { createClient } from "@/lib/supabase/server";
import type { Said } from "../account";

const text = (form: FormData, name: string) => String(form.get(name) ?? "").trim();
const NOT_YOU = { error: "Only an admin can do that." }, AGAIN = { error: "That didn't save. Your words are still here, so please try again." };
const PREVIEW = { error: "This is a preview. Connect a database to save." };

/** The database checks this too. */
async function admin() {
  const person = await getPerson();
  return !person?.admin ? { no: NOT_YOU } : person.preview ? { no: PREVIEW } : { db: await createClient() };
}

export async function saveOne(_: Said, form: FormData): Promise<Said> {
  const { db, no } = await admin();
  if (!db) return no;
  const gave = ["time", "intro", "money"].find((g) => g === text(form, "gave")) ?? "nothing";
  if (!text(form, "name")) return { error: "Add their name." };
  const { error } = await db.from("the_one").upsert({ id: 1, name: text(form, "name").slice(0, 80), problem: text(form, "problem").slice(0, 1000), words: text(form, "words").slice(0, 1000), gave, updated_at: new Date().toISOString() });
  if (error) { console.error("Saving the One failed:", error.code); return AGAIN; }
  refresh();
  return { ok: "Saved." };
}

export async function addTalk(_: Said, form: FormData): Promise<Said> {
  const { db, no } = await admin();
  if (!db) return no;
  const [id, ...rest] = text(form, "who").split("|"), user = rest.join("|"), person = (user || text(form, "person")).slice(0, 80);
  const on = text(form, "on"), said = text(form, "said").slice(0, 4000);
  if (!person || !said || !/^\d{4}-\d{2}-\d{2}$/.test(on)) return { error: "Add who it was, the day, and what they said." };
  const { error } = await db.from("conversations").insert({ person, user_id: id || null, happened_on: on, said });
  if (error) { console.error("Saving a conversation failed:", error.code); return AGAIN; }
  refresh();
  return { ok: "Saved." };
}

export async function markAnswered(form: FormData): Promise<void> {
  const { db } = await admin();
  if (!db) return;
  const { error } = await db.from("feedback").update({ answered_at: new Date().toISOString() }).eq("id", text(form, "id"));
  if (error) console.error("Marking feedback failed:", error.code);
  refresh();
}
