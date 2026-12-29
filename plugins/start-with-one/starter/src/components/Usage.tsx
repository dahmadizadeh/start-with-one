"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { logOut } from "@/app/account";
import { analyticsOn, browserSaysNo, forgetPerson, identify, optedOut, setCounting, trackPage } from "@/lib/analytics";

/** Counts each page once, by kind. */
export function PageViews() {
  const path = usePathname();
  useEffect(() => { trackPage(); }, [path]);
  return null;
}

/** Links what's counted to an account by id. No name or email. */
export function LoggedIn({ id, admin }: { id: string; admin: boolean }) {
  useEffect(() => { identify(id, { admin }); }, [id, admin]);
  return null;
}

/** Logging out also forgets them in this browser, so the next person on it isn't mixed up with them. */
export const LogOut = () => <form action={logOut} onSubmit={forgetPerson}><button className="btn plain small">Log out</button></form>;

/** On the privacy page: anyone can say no. */
export function CountingChoice() {
  const [on, setOn] = useState<boolean | null>(null);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- only the browser knows
  useEffect(() => { setOn(!optedOut()); }, []);
  if (!analyticsOn() || on === null) return null;
  if (browserSaysNo()) return <p role="status"><b>Your browser asks sites not to track you, so your visits aren&apos;t counted.</b></p>;
  return <p><button className="btn small plain" onClick={() => { setCounting(!on); setOn(!optedOut()); }}>{on ? "Don't count my visits" : "Count my visits"}</button> <span role="status">{on ? "" : "Your visits in this browser aren't counted."}</span></p>;
}
