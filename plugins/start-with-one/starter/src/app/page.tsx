import Link from "next/link";
import config from "@/app.config";
import { PublicFrame } from "@/components/Frame";

/** The home page. It has to say what the app does and link to the privacy page, or Google won't approve sign-in. */
export default function Home() {
  return (
    <PublicFrame>
      <section className="hero">
        <h1>{config.promise}</h1>
        <p>{config.description}</p>
        <Link className="btn" href="/signup">{config.button}</Link>
      </section>
    </PublicFrame>
  );
}
