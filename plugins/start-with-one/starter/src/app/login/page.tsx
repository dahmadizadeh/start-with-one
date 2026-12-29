import Link from "next/link";
import { LogInForm } from "@/components/Forms";
import { PublicFrame } from "@/components/Frame";
import { Google } from "@/components/Google";

export const metadata = { title: "Log in" };
export const dynamic = "force-dynamic";

export default async function LogIn({ searchParams }: PageProps<"/login">) {
  const { google } = await searchParams;
  return (
    <PublicFrame narrow>
      <h1>Log in</h1>
      {google && <p role="alert" className="wrong">{google === "stopped" ? "Google sign-in was stopped." : "Google sign-in didn't work."} Try again, or use your email.</p>}
      <Google /><LogInForm />
      <p><Link href="/forgot">Forgot your password?</Link> New here? <Link href="/signup">Sign up</Link></p>
    </PublicFrame>
  );
}
