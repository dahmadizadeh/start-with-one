import type { Metadata } from "next";
import config from "@/app.config";
import { PublicFrame } from "@/components/Frame";
import { CountingChoice } from "@/components/Usage";
import { ABOUT, type Service } from "@/lib/legal";

export const metadata: Metadata = { title: "Privacy", description: `What ${config.name} keeps, who can see it and how to delete it.` };

/** Built from app.config.ts, so it says what the app really does. */
export default function Privacy() {
  const { name, contact, services, collects, legal } = config;
  const used = (Object.keys(ABOUT) as Service[]).filter((s) => services[s]);
  const ai = services.anthropic || services.openai;
  return (
    <PublicFrame narrow>
      <h1>Privacy at {name}</h1>
      <p>{name} is run by {legal.owner || "[owner]"}. Last updated {legal.updated || "[date]"}.</p>
      <h2>What we keep</h2>
      <ul>
        <li>Your account: your name, your email and, if you use one, a scrambled copy of your password.</li>
        {services.google && <li>If you log in with Google: the name, email and picture link Google gives us. We can&apos;t see your Gmail, calendar or files.</li>}
        {collects.map((c) => <li key={c}>{c}</li>)}
        <li>When you last came, and how often {name} helped you.</li>
        <li>Feedback you send, the kind of page you were on, and notes we take if we talk to you.</li>
      </ul>
      {ai && <><h2>What the AI reads</h2><p>When you use a feature that needs AI, what you give it goes to {services.anthropic ? "Claude, made by Anthropic" : "OpenAI"}, to write the answer.</p></>}
      {services.posthog && <><h2>How we see what&apos;s useful</h2>
        <p>PostHog tells us which kind of page you open, what you do there, errors, your type of device, the site you came from and your rough location. When you&apos;re logged in, it&apos;s linked to an account number, not your name or email.</p>
        <p>It can also record how you move around a page. All words, everything you type and all pictures are hidden before anything leaves your browser.</p>
        <CountingChoice /></>}
      <h2>Who else handles it</h2>
      <ul>{used.map((s) => <li key={s}><b>{ABOUT[s].name}</b> {ABOUT[s].does}.</li>)}</ul>
      <p>The people who run {name} can see your account and feedback. We don&apos;t sell your data or use it for advertising.</p>
      <h2>In your browser</h2>
      <p>A cookie keeps you logged in.{services.posthog && " Your browser also keeps a random visitor number, so we can count visits."}</p>
      <h2>How long we keep it, and deleting it</h2>
      <p>We keep it while you have an account. You can delete your account inside {name}, which removes your login and what&apos;s saved with it. Backups can take longer to clear.{services.posthog && " Usage records at PostHog aren't deleted with your account. They hold an account number, not your name. Write to us and we'll delete those too."} For anything else, write to {contact ? <a href={`mailto:${contact}`}>{contact}</a> : "[contact]"}.</p>
    </PublicFrame>
  );
}
