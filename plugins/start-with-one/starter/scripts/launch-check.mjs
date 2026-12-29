// What's ready and what isn't. Reads only. Usage: npm run launch-check [-- https://your-address]
import { existsSync, readFileSync } from "node:fs";
import config from "../src/app.config.ts";
import { settings } from "./settings.mjs";

const s = settings(), site = (process.argv[2] || s.site).replace(/\/$/, "");
let missing = 0;
const say = (ok, what, fix) => { if (!ok) missing++; console.log(`${ok ? "Ready  " : "To do  "} ${what}${ok ? "" : `\n         ${fix}`}`); };
const get = (url, init) => fetch(url, { ...init, signal: AbortSignal.timeout(10_000) }).catch(() => null);

const { legal, services } = config;
say(config.name !== "My App" && !config.promise.startsWith("Say who"), "The name and promise are yours", "Fill in name, promise and description in src/app.config.ts.");
say(config.contact.includes("@"), "People can write to you", "Add contact in src/app.config.ts.");
say(legal.owner && legal.place && legal.updated, "The privacy page and terms name who runs the app", "Fill in legal in src/app.config.ts.");
say(legal.reviewed === true, "You've read the privacy page and terms", "Read /privacy and /terms, then say so. Only you can do this one.");
say(readFileSync(".gitignore", "utf8").includes(".env"), "Keys stay out of the code", "Add .env* to .gitignore.");

const headers = { apikey: s.key };
const auth = s.url && s.key ? await get(`${s.url}/auth/v1/settings`, { headers }) : null;
say(auth?.ok, "The database is connected", "Add SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY to .env.local.");
if (auth?.ok) {
  console.log(`         Project: ${new URL(s.url).host}`);
  const rows = await get(`${s.url}/rest/v1/profiles?select=user_id&limit=1`, { headers }), body = await rows?.json().catch(() => null);
  say(body?.code === "42501", "The database is set up, and visitors can't read it", body?.code === "PGRST205" ? "Run supabase/migrations/0001_start.sql in Supabase." : "Visitors should be refused here. Check the rules before going live.");
  const a = await auth.json();
  if (services.google) say(a.external?.google, "Google sign-in is on", "Set it up in the Google console and Supabase, or set google to false.");
  say(a.mailer_autoconfirm === false, "People confirm their email", "Turn on Confirm email in Supabase, or anyone can sign up as someone else.");
  console.log("Check   Emails reach strangers: Supabase's built-in sender is only for testing. Connect your own under Authentication, Emails.");
}
if (services.posthog) say(s.posthog.startsWith("phc_"), "Usage is being counted", "Add NEXT_PUBLIC_POSTHOG_KEY, or set posthog to false.");
say(existsSync(".vercel/project.json"), "The app is linked to Vercel", "Run vercel link.");

if (site) {
  const home = await get(site), html = (await home?.text()) ?? "";
  say(home?.ok && home.url.startsWith("https://"), `${site} opens`, "Deploy it, then check the address.");
  say(/href="\/privacy"/.test(html) && /href="\/terms"/.test(html), "The home page links to the privacy page and terms", "Google looks for these.");
  for (const page of ["/privacy", "/terms"]) { const r = await get(site + page), t = (await r?.text()) ?? ""; say(r?.ok && !/\[(owner|date|contact|place)\]/.test(t), `${page} is live with nothing left blank`, "Fill in src/app.config.ts and deploy again."); }
  const shut = await get(`${site}/admin`, { redirect: "manual" });
  say([302, 303, 307, 308].includes(shut?.status), "Visitors can't open /admin", "Stop and fix this before sharing the link.");
} else console.log("Later   Once it's live, run this again with the address.");
console.log(missing ? `\n${missing} left to do.` : "\nEverything checked is ready.");
process.exit(missing ? 1 : 0);
