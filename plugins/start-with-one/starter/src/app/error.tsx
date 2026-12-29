"use client";

import { useEffect } from "react";
import { track } from "@/lib/analytics";

export default function Problem({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => { console.error(error); track("error_page_shown"); }, [error]);
  return (
    <main className="narrow">
      <h1>Something went wrong.</h1>
      <p>Try again, and if it keeps happening, reload the page.</p>
      <button className="btn" onClick={() => retry()}>Try again</button>
    </main>
  );
}
