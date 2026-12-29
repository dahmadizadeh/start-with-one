import { ForgotForm } from "@/components/Forms";
import { PublicFrame } from "@/components/Frame";

export const metadata = { title: "Forgot your password" };

export default function Forgot() {
  return <PublicFrame narrow><h1>Get a new password</h1><ForgotForm /></PublicFrame>;
}
