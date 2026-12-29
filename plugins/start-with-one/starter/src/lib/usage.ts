// What we count, and how it's cleaned first. Ordinary code with no imports from PostHog, so it can be tested.
// The rule: say what someone did, never what they wrote, who it was about or where it was.

export type Props = Record<string, string | number | boolean | null>;
/** Every page in the app. Anything not listed is counted as "/other", so a private address can't slip out. A test keeps this complete. */
const PAGES = ["login", "signup", "forgot", "reset", "confirm", "privacy", "terms", "app", "admin"];
/** "/app/9f3a" becomes "/app/[id]". What a page is about never leaves the browser. */
export function pageOf(path: string): string {
  const [first, second] = path.split(/[?#]/)[0].split("/").filter(Boolean);
  if (!first) return "/";
  return PAGES.includes(first) ? `/${first}${second ? "/[id]" : ""}` : "/other";
}

/** Our own addresses keep only the kind of page and where the visit came from. Other sites keep only their name. */
export function cleanUrl(url: string, home: string): string {
  try {
    const u = new URL(url, home);
    if (!/^https?:$/.test(u.protocol)) return "";
    if (u.origin !== home) return u.origin;
    if (/^\/_next\//.test(u.pathname)) return u.origin + u.pathname;
    const from = [...u.searchParams].filter(([k]) => /^(utm_(source|medium|campaign|content|term)|ref)$/.test(k));
    return `${u.origin}${pageOf(u.pathname)}${from.length ? `?${new URLSearchParams(from)}` : ""}`;
  } catch { return ""; }
}

/** Errors can quote what someone wrote, such as a broken reply. Keep the shape, drop the quotes. */
const cleanError = (s: string) => s.replace(/"[^"]*"|'[^']*'|`[^`]*`|\u201c[^\u201d]*\u201d/g, "\u2026").slice(0, 200);

/** Cleans everything in an event just before it leaves, whatever added it. */
export function cleanEvent<T>(value: T, home: string, key = ""): T {
  if (typeof value === "string") {
    if (key === "title" || key === "$title") return "" as T;
    if (key === "value" || key === "$exception_message") return cleanError(value) as T;
    if (/pathname$/.test(key)) return (value.startsWith("/") ? pageOf(value) : "") as T;
    return (/^(https?|blob):/.test(value) ? cleanUrl(value, home) : value) as T;
  }
  if (Array.isArray(value)) return value.map((v) => cleanEvent(v, home, key)) as T;
  if (value && Object.getPrototypeOf(value) === Object.prototype) return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, cleanEvent(v, home, k)])) as T;
  return value;
}

// What a replay needs to draw the page. Everything else could hold a name: labels, links, pictures, placeholders.
const DRAWING = /^(class|style|type|role|rel|media|width|height|viewbox|d|fill|fill-rule|clip-rule|stroke|stroke-width|stroke-linecap|stroke-linejoin|cx|cy|r|rx|ry|x|y|x1|x2|y1|y2|points|transform|preserveaspectratio|xmlns|offset|stop-color|gradientunits|rows|cols|min|max|step|open|hidden|disabled|dir|_csstext|rr_.*|aria-(pressed|expanded|selected|current|hidden|busy|live))$/i;
export function maskAttribute(name: string, value: string, element?: { tagName?: string }): string {
  if (DRAWING.test(name)) return value;
  if (/^(href|xlink:href)$/i.test(name) && element?.tagName?.toLowerCase() === "link") return value;
  return "";
}

/** After the app has helped a few times, it's fair to ask how it's going. At most once a month. */
export const ENOUGH = 4, ASK_AGAIN_DAYS = 30;
/** `last` is when they were last asked, in milliseconds. */
export const timeToAsk = (useful: number, last: number | null, now: number) => useful >= ENOUGH && (last === null || now - last > ASK_AGAIN_DAYS * 86_400_000);

export type Said = { kind: "idea" | "problem" | "love" | "score"; score: "very" | "somewhat" | "not" | null; text: string; page: string };
/** Checks what a browser sent before it goes any further. */
export function readFeedback(raw: unknown): Said | null {
  const f = (raw ?? {}) as Record<string, unknown>;
  const kind = (["idea", "problem", "love", "score"] as const).find((k) => k === f.kind);
  const score = kind === "score" ? (["very", "somewhat", "not"] as const).find((s) => s === f.score) ?? null : null;
  const text = typeof f.text === "string" ? f.text.trim().slice(0, 2000) : "";
  if (!kind || (kind === "score" ? !score : !text)) return null;
  return { kind, score, text, page: pageOf(typeof f.page === "string" ? f.page : "/") };
}
