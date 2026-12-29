import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "./supabase/server";
import { inPreview } from "./supabase/env";

export type Person = { id: string; name: string; admin: boolean; preview: boolean };

/** Who is logged in, or null. Also notes that they came by. */
export const getPerson = cache(async (): Promise<Person | null> => {
  await connection(); // private pages are made for each visit, never ahead of time
  if (inPreview()) return { id: "preview", name: "Sam", admin: true, preview: true };
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth?.claims?.sub) return null;
  const { data, error } = await supabase.rpc("arrive").single<{ name: string; admin: boolean }>();
  if (error) throw new Error(`Couldn't open the account: ${error.message}`);
  return { id: auth.claims.sub, name: data.name, admin: data.admin, preview: false };
});

export async function mustBePerson() {
  return (await getPerson()) ?? redirect("/login");
}
