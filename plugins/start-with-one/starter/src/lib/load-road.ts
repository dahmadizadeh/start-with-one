import "server-only";
import { exampleRoad, type Note, type One, type Road } from "./road";
import { createClient } from "./supabase/server";
import type { Person } from "./person";

type Row = { user_id: string; name: string; email: string; created_at: string; seen_at: string; useful: number; useful_at: string | null };

/** Everything the admin page shows. The admin is left out, so your own visits don't look like a customer's. */
export async function loadRoad(person: Person, now: number): Promise<Road> {
  if (person.preview) return exampleRoad(now);
  const db = await createClient();
  const [one, users, notes, talks] = await Promise.all([
    db.from("the_one").select("name, problem, words, gave").maybeSingle<One>(),
    db.from("profiles").select("*").neq("user_id", person.id).order("created_at", { ascending: false }).returns<Row[]>(),
    db.from("feedback").select("id, user_id, kind, score, text, page, created_at, answered_at").neq("user_id", person.id).order("created_at", { ascending: false })
      .returns<(Pick<Note, "id" | "kind" | "score" | "text" | "page"> & { user_id: string; created_at: string; answered_at: string | null })[]>(),
    db.from("conversations").select("id, person, user_id, happened_on, said").order("happened_on", { ascending: false }).returns<{ id: string; person: string; user_id: string | null; happened_on: string; said: string }[]>(),
  ]);
  for (const r of [one, users, notes, talks]) if (r.error) throw new Error(`Couldn't load the road: ${r.error.message}`);
  const talked = new Set(talks.data!.map((t) => t.user_id)), who = new Map(users.data!.map((u) => [u.user_id, u]));
  return {
    one: one.data,
    users: users.data!.map((u) => ({ id: u.user_id, name: u.name, email: u.email, joined: u.created_at, seen: u.seen_at, useful: u.useful, usefulAt: u.useful_at, talked: talked.has(u.user_id) })),
    notes: notes.data!.map(({ user_id, created_at, answered_at, ...n }) => ({ ...n, name: who.get(user_id)?.name ?? "Someone", email: who.get(user_id)?.email ?? user_id, at: created_at, answered: answered_at !== null })),
    talks: talks.data!.map(({ id, person, happened_on, said }) => ({ id, person, on: happened_on, said })),
  };
}
