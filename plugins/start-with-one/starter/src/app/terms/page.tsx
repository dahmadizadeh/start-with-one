import type { Metadata } from "next";
import Link from "next/link";
import config from "@/app.config";
import { PublicFrame } from "@/components/Frame";

export const metadata: Metadata = { title: "Terms", description: `The rules for using ${config.name}.` };

/** A plain starting point, not legal advice. Whoever runs the app reads it before going live. */
export default function Terms() {
  const { name, contact, services, legal } = config;
  return (
    <PublicFrame narrow>
      <h1>Terms for {name}</h1>
      <p>These are the rules between you and {legal.owner || "[owner]"}, who runs {name}. By using it, you agree to them. Last updated {legal.updated || "[date]"}.</p>
      <h2>Your account</h2><p>You need to be at least 13. Use your real email, keep your password to yourself, and tell us if someone else gets in.</p>
      <h2>What&apos;s yours stays yours</h2><p>You own what you put in. You let us store and use it only to run {name} for you. Our <Link href="/privacy">privacy page</Link> says who handles it.</p>
      <h2>Please don&apos;t</h2><ul><li>Break the law, or put in things you don&apos;t have the right to share.</li><li>Try to get into other people&apos;s accounts, or overload or break the service.</li><li>Use it to harm, harass or trick anyone.</li></ul>
      {(services.anthropic || services.openai) && <><h2>AI makes mistakes</h2><p>Check anything important before you rely on it.</p></>}
      {services.stripe && <><h2>Paying</h2><p>We show the price before you pay. Write to us if something looks wrong with a charge.</p></>}
      <h2>It&apos;s early</h2><p>{name} is new and offered as it is. It may change, stop or have mistakes, and we can&apos;t promise it will always work. As far as the law allows, we aren&apos;t responsible for losses that come from using it.</p>
      <h2>Ending</h2><p>You can stop and delete your account at any time. We can close an account that breaks these rules.</p>
      <h2>Changes and questions</h2><p>If these rules change in a way that matters, we&apos;ll tell you first. The laws of {legal.place || "[place]"} apply. Write to {contact ? <a href={`mailto:${contact}`}>{contact}</a> : "[contact]"}.</p>
    </PublicFrame>
  );
}
