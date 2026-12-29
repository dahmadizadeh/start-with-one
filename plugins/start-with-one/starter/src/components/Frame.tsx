import Link from "next/link";
import type { ReactNode } from "react";
import { logOut } from "@/app/account";
import config from "@/app.config";
import type { Person } from "@/lib/person";
import { GiveFeedback, OneQuestion } from "./Feedback";
import { LoggedIn } from "./Usage";

/** Pages anyone can open. */
export function PublicFrame({ children, narrow }: { children: ReactNode; narrow?: boolean }) {
  return (
    <>
      <header className="top"><Link className="logo" href="/">{config.name}</Link><Link className="link" href="/login">Log in</Link></header>
      <main className={narrow ? "narrow" : undefined}>{children}</main>
      <footer><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link>{config.contact && <a href={`mailto:${config.contact}`}>Contact</a>}</footer>
    </>
  );
}

/** Pages for someone who's logged in. */
export function AppFrame({ person, children }: { person: Person; children: ReactNode }) {
  return (
    <>
      {person.preview && <p className="preview">This is a preview with example people. Nothing is saved until you connect a database.</p>}
      <header className="top">
        <Link className="logo" href="/app">{config.name}</Link>
        <nav>{person.admin && <Link className="link" href="/admin">Road to One</Link>}<GiveFeedback /><form action={logOut}><button className="btn plain small">Log out</button></form></nav>
      </header>
      <main>{children}</main>
      <OneQuestion />
      {!person.preview && <LoggedIn id={person.id} admin={person.admin} />}
    </>
  );
}
