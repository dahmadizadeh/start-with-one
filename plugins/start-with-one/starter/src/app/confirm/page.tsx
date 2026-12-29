import Link from "next/link";
import { ConfirmForm } from "@/components/Forms";
import { PublicFrame } from "@/components/Frame";

export const dynamic = "force-dynamic";
// The address holds a one-time secret, so never pass it on to another site.
export const metadata = { title: "Your email is ready", referrer: "no-referrer" as const, robots: { index: false } };

export default async function Confirm({ searchParams }: PageProps<"/confirm">) {
  const { code, token_hash } = await searchParams;
  const one = (v: string | string[] | undefined) => (typeof v === "string" ? v : "");
  const ready = one(code) || one(token_hash);
  return (
    <PublicFrame narrow>
      <h1>{ready ? "Your email is ready" : "This link has ended"}</h1>
      {ready ? <ConfirmForm code={one(code)} hash={one(token_hash)} /> : <p><Link href="/login">Log in</Link>, or <Link href="/forgot">ask for a new link</Link>.</p>}
    </PublicFrame>
  );
}
