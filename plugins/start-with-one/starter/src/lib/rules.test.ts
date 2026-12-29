// Runs the real migrations on a real Postgres and checks that people can't see each other's rows.
import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { beforeAll, describe, expect, it } from "vitest";

const [ANA, BEN, BOSS, LIAR] = ["a", "b", "c", "d"].map((x) => `00000000-0000-0000-0000-00000000000${x}`);
const TABLES = ["profiles", "feedback", "the_one", "conversations"];
const db = new PGlite();

/** Runs one query the way Supabase does for a logged-in person, or a visitor when null. */
const as = <T = Record<string, unknown>>(user: string | null, sql: string, params: unknown[] = []) =>
  db.transaction(async (tx) => {
    await tx.query("select set_config('test.uid', $1, true)", [user ?? ""]);
    await tx.exec(`set local role ${user ? "authenticated" : "anon"}`);
    const r = await tx.query<T>(sql, params);
    return { rows: r.rows, changed: r.affectedRows ?? 0 };
  });

beforeAll(async () => {
  // The parts Supabase provides. Tables start wide open, to prove we close them.
  await db.exec(`
    create role anon; create role authenticated; create role service_role bypassrls;
    create schema auth; create table auth.users (id uuid primary key, email text, email_confirmed_at timestamptz, raw_user_meta_data jsonb);
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
    grant usage on schema auth, public to anon, authenticated, service_role;
    alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
    alter default privileges in schema public grant execute on functions to anon, authenticated, service_role;
    insert into auth.users values ('${ANA}', 'ana@example.com', now(), '{"name":"Ana"}'), ('${BEN}', 'ben@example.com', now(), null), ('${BOSS}', 'boss@example.com', now(), '{"name":"Boss"}'), ('${LIAR}', 'liar@example.com', null, null);`);
  for (const f of readdirSync("supabase/migrations").sort()) await db.exec(readFileSync(`supabase/migrations/${f}`, "utf8"));
  for (const who of [ANA, BEN, BOSS]) await as(who, "select * from arrive()");
  await db.query("select make_admin('boss@example.com')");
  await as(ANA, "select give_feedback('problem', null, 'secret words', '/app')");
  await as(BOSS, "insert into the_one (name) values ('Ana')");
  await as(BOSS, "insert into conversations (person, user_id, happened_on, said) values ('Ana', $1, '2027-01-02', 'private note')", [ANA]);
}, 30_000);

describe("who can see what", () => {
  it("shows a visitor nothing", async () => {
    for (const t of TABLES) await expect(as(null, `select * from ${t}`), t).rejects.toThrow(/permission denied/);
    await expect(as(null, "select * from arrive()")).rejects.toThrow(/permission denied/);
  });
  it("shows people only their own rows, and none of your notes", async () => {
    expect((await as(BEN, "select name from profiles")).rows).toEqual([{ name: "ben" }]);
    for (const t of ["feedback", "the_one", "conversations"]) expect((await as(BEN, `select * from ${t}`)).rows, t).toEqual([]);
    expect((await as(ANA, "select text from feedback")).rows).toEqual([{ text: "secret words" }]);
    expect((await as(ANA, "select * from conversations")).rows).toEqual([]);
  });
  it("shows an admin everything", async () => {
    for (const [t, n] of [["profiles", 3], ["feedback", 1], ["the_one", 1], ["conversations", 1]] as const) expect((await as(BOSS, `select * from ${t}`)).rows.length, t).toBe(n);
  });
  it("lets nobody change what isn't theirs, or make themselves an admin", async () => {
    await expect(as(BEN, "insert into the_one (name) values ('Ben')")).rejects.toThrow(/row-level security/);
    await expect(as(BEN, "insert into conversations (person, happened_on, said) values ('x', '2027-01-01', 'x')")).rejects.toThrow(/row-level security/);
    await expect(as(BEN, "update profiles set useful = 99")).rejects.toThrow(/permission denied/);
    await expect(as(BEN, "insert into private.admins values ($1)", [BEN])).rejects.toThrow(/permission denied/);
    await expect(as(BEN, "select make_admin('ben@example.com')")).rejects.toThrow(/permission denied/);
    expect((await as(BEN, "update feedback set answered_at = now()")).changed).toBe(0);
  });
  it("won't make an admin of someone whose email was never checked", async () => {
    expect((await db.query("select make_admin('liar@example.com') as ok")).rows).toEqual([{ ok: false }]);
  });
  it("counts how often it helped, limits feedback, and deletes everything with the account", async () => {
    await as(ANA, "select count_useful()");
    expect((await as(BOSS, "select useful from profiles where user_id = $1", [ANA])).rows).toEqual([{ useful: 1 }]);
    const sent: unknown[] = [];
    for (let i = 0; i < 21; i++) sent.push((await as<{ ok: boolean }>(BEN, "select give_feedback('idea', null, 'x', '/app') as ok")).rows[0].ok);
    expect(sent.lastIndexOf(true)).toBe(19);
    await as(ANA, "select delete_my_account()");
    for (const t of ["profiles", "feedback", "conversations"]) expect((await as(BOSS, `select * from ${t} where user_id = $1`, [ANA])).rows, t).toEqual([]);
  });
});
