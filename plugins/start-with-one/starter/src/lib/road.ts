// The Road to One: what to do next, worked out from what's really happened. Ordinary code, so it can be tested.
export type One = { name: string; problem: string; words: string; gave: "nothing" | "time" | "intro" | "money" };
export type User = { id: string; name: string; email: string; joined: string; seen: string; useful: number; usefulAt: string | null; talked: boolean };
export type Note = { id: string; name: string; email: string; kind: "idea" | "problem" | "love" | "score"; score: "very" | "somewhat" | "not" | null; text: string; page: string; at: string; answered: boolean };
export type Talk = { id: string; person: string; on: string; said: string };
export type Road = { one: One | null; users: User[]; notes: Note[]; talks: Talk[] };

const DAY = 86_400_000;
const since = (iso: string, now: number) => (now - Date.parse(iso)) / DAY;
/** The app helped them, then they stopped coming. */
export const wentQuiet = (u: User, now: number) => u.useful > 0 && since(u.seen, now) >= 7;
export const state = (u: User, now: number) => (wentQuiet(u, now) ? "Went quiet" : u.useful > 0 ? "It helped them" : since(u.joined, now) < 1 ? "New" : "Hasn't got value yet");

/** Each person's latest answer to "How would you feel if you couldn't use this any more?" */
export function wouldMissIt(notes: Note[]) {
  const latest = new Map<string, Note>();
  for (const n of [...notes].sort((a, b) => a.at.localeCompare(b.at))) if (n.kind === "score") latest.set(n.email, n);
  const all = [...latest.values()], very = all.filter((n) => n.score === "very").length;
  return { answers: all.length, very, percent: all.length ? Math.round((100 * very) / all.length) : 0 };
}

const names = (list: { name: string }[]) => (list.length < 3 ? list.map((x) => x.name).join(" and ") : `${list[0].name}, ${list[1].name} and ${list.length - 2} more`);
const people = (n: number) => (n === 1 ? "1 person" : `${n} people`);

/** The one thing to do today, and why. */
export function nextStep({ one, users, notes, talks }: Road, now: number): { do: string; why: string } {
  if (!one) return { do: "Name one person with this problem.", why: "A real person you can call, not a type of customer. Everything after this gets easier." };
  const waiting = notes.filter((n) => !n.answered && n.kind !== "score");
  const stuck = waiting.filter((n) => n.kind === "problem");
  if (stuck.length) return { do: `Write back to ${stuck[0].name}.`, why: "They told you something is wrong. A quick personal reply is how people start to trust a new app." };
  const strangers = users.filter((u) => !u.talked);
  if (strangers.length) return { do: `Talk to ${names(strangers)}.`, why: `${people(strangers.length)} signed up and you haven't talked to ${strangers.length === 1 ? "them" : "any of them"}. Ask what they were hoping for.` };
  const last = talks.map((t) => t.on).sort().at(-1);
  if (!last || since(last, now) >= 7) return { do: `Have a conversation with ${one.name}.`, why: last ? "It's been a week since your last conversation with anyone." : "Ask about the last time the problem happened. Listen more than you talk." };
  if (one.gave === "nothing") return { do: `Ask ${one.name} for something real.`, why: "Money, an hour of their time, or an introduction. Kind words cost nothing, so they don't prove anything." };
  const quiet = users.filter((u) => wentQuiet(u, now));
  if (quiet.length) return { do: `Ask ${quiet[0].name} what happened.`, why: "The app helped them, then they stopped coming. They know something you don't." };
  if (!users.length) return { do: `Get ${one.name} using it.`, why: "Sit next to them if you can, and don't help. Where they hesitate is your next fix." };
  if (waiting.length) return { do: `Write back to ${waiting[0].name}.`, why: "They took the time to tell you what they think." };
  return { do: "Fix the thing you've heard most.", why: "Read your last few conversations. Choose the problem that came up more than once." };
}

/** What the builder sees before a database is connected. */
export function exampleRoad(now: number): Road {
  const ago = (d: number) => new Date(now - d * DAY).toISOString();
  return {
    one: { name: "Maya", problem: "Loses an hour every Friday chasing her team for updates", words: "I feel like a babysitter with a spreadsheet.", gave: "time" },
    users: [
      { id: "1", name: "Maya", email: "maya@example.com", joined: ago(12), seen: ago(0.2), useful: 9, usefulAt: ago(0.2), talked: true },
      { id: "2", name: "Tom", email: "tom@example.com", joined: ago(11), seen: ago(9), useful: 2, usefulAt: ago(9), talked: true },
      { id: "3", name: "Ines", email: "ines@example.com", joined: ago(0.5), seen: ago(0.4), useful: 0, usefulAt: null, talked: false },
    ],
    notes: [
      { id: "1", name: "Maya", email: "maya@example.com", kind: "score", score: "very", text: "I'd go back to chasing people.", page: "/app", at: ago(1), answered: false },
      { id: "2", name: "Tom", email: "tom@example.com", kind: "idea", score: null, text: "Could it remind me on Thursday instead?", page: "/app", at: ago(9), answered: true },
    ],
    talks: [{ id: "1", person: "Maya", on: ago(2).slice(0, 10), said: "Showed me the spreadsheet. She updates it by hand after every message." }],
  };
}
