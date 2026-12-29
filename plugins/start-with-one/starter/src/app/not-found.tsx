import Link from "next/link";
import { PublicFrame } from "@/components/Frame";

export default function NotFound() {
  return <PublicFrame narrow><h1>This page isn&apos;t here.</h1><p>The link may be old. <Link href="/">Go to the start</Link></p></PublicFrame>;
}
