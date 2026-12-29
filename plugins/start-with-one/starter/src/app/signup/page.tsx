import Link from "next/link";
import { SignUpForm } from "@/components/Forms";
import { PublicFrame } from "@/components/Frame";
import { Google } from "@/components/Google";

export const metadata = { title: "Sign up" };
export const dynamic = "force-dynamic";

export default function SignUp() {
  return (
    <PublicFrame narrow>
      <h1>Sign up</h1>
      <Google /><SignUpForm />
      <p>By signing up you agree to the <Link href="/terms">terms</Link> and <Link href="/privacy">privacy page</Link>. Already have an account? <Link href="/login">Log in</Link></p>
    </PublicFrame>
  );
}
