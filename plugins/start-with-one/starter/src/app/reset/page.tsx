import Link from "next/link";
import { ResetForm } from "@/components/Forms";
import { PublicFrame } from "@/components/Frame";

export const dynamic = "force-dynamic";
// The address holds a one-time secret, so never pass it on to another site.
export const metadata = { title: "Choose a new password", referrer: "no-referrer" as const, robots: { index: false } };

export default async function Reset({ searchParams }: PageProps<"/reset">) {
  const { code, token_hash } = await searchParams;
  const one = (v: string | string[] | undefined) => (typeof v === "string" ? v : "");
  const ready = one(code) || one(token_hash);
  return (
    <PublicFrame narrow>
      <h1>{ready ? "Choose a new password" : "This link has ended"}</h1>
      {ready ? <ResetForm code={one(code)} hash={one(token_hash)} /> : <p><Link href="/login">Log in</Link>, or <Link href="/forgot">ask for a new link</Link>.</p>}
    </PublicFrame>
  );
}
