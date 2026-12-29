"use client";

import { useActionState } from "react";
import { addTalk, saveOne } from "@/app/admin/actions";
import type { One } from "@/lib/road";

const GAVE = [["nothing", "Nothing yet"], ["time", "Their time"], ["intro", "An introduction"], ["money", "Money"]] as const;

export function OneForm({ one }: { one: One | null }) {
  const [said, save, pending] = useActionState(saveOne, null);
  return (
    <form className="form" action={save}>
      <label>Their name<input name="name" defaultValue={one?.name} maxLength={80} required /></label>
      <label>The problem they have<textarea name="problem" rows={2} defaultValue={one?.problem} maxLength={1000} /></label>
      <label>In their own words<textarea name="words" rows={2} defaultValue={one?.words} maxLength={1000} /></label>
      <label>What they&apos;ve given you so far<select name="gave" defaultValue={one?.gave ?? "nothing"}>{GAVE.map(([id, label]) => <option key={id} value={id}>{label}</option>)}</select></label>
      <button className="btn small" disabled={pending}>{pending ? "Saving" : "Save"}</button>
      <p role="status" className={said?.error ? "wrong" : undefined}>{said?.error ?? said?.ok}</p>
    </form>
  );
}

export function TalkForm({ users, today }: { users: { id: string; name: string }[]; today: string }) {
  const [said, save, pending] = useActionState(addTalk, null);
  return (
    <form className="form" action={save}>
      {users.length > 0 && <label>Someone who signed up<select name="who" defaultValue=""><option value="">Someone else</option>{users.map((u) => <option key={u.id} value={`${u.id}|${u.name}`}>{u.name}</option>)}</select></label>}
      <label>{users.length ? "Or someone else's name" : "Who you talked to"}<input name="person" maxLength={80} /></label>
      <label>When<input name="on" type="date" defaultValue={today} required /></label>
      <label>What they said, in their words<textarea name="said" rows={3} maxLength={4000} required /></label>
      <button className="btn small" disabled={pending}>{pending ? "Saving" : "Save this conversation"}</button>
      <p role="status" className={said?.error ? "wrong" : undefined}>{said?.error ?? said?.ok}</p>
    </form>
  );
}
