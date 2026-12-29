"use client";

import { useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { countUseful, sendFeedback } from "@/app/account";
import config from "@/app.config";
import { markAsked, noteUseful, shouldAsk, subscribe, track } from "@/lib/analytics";
import type { Said } from "@/lib/usage";

/** Call this when the app has really helped someone, such as when they finish the thing they came to do. */
export function useful(what: string) {
  track(what, { useful: true });
  noteUseful();
  void countUseful().catch(() => {});
}

const send = (said: Partial<Said>) => sendFeedback({ ...said, page: location.pathname }).catch(() => false);
const KINDS = [["idea", "I have an idea"], ["problem", "Something's wrong"], ["love", "I like this"]] as const;
const ASK = { idea: "What would make this better?", problem: "What happened, and what did you expect?", love: "What's working for you?" };

export function GiveFeedback() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [kind, setKind] = useState<keyof typeof ASK>("idea");
  const [text, setText] = useState("");
  const [how, setHow] = useState<"writing" | "sending" | "sent" | "failed">("writing");
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!text.trim() || how === "sending") return;
    setHow("sending");
    const ok = await send({ kind, text });
    setHow(ok ? "sent" : "failed"); // if it failed, the words are still here
    if (ok) { setText(""); track("feedback_sent", { kind }); }
  };
  return (
    <>
      <button className="btn plain small" type="button" onClick={() => { setHow("writing"); dialog.current?.showModal(); }}>Give feedback</button>
      <dialog ref={dialog} aria-label="Give feedback" onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}>
        {how === "sent" ? <div className="form"><h2>Thank you.</h2><p role="status">It went straight to the person who builds {config.name}. They may write back.</p><button className="btn" type="button" onClick={() => dialog.current?.close()}>Done</button></div> : (
          <form className="form" onSubmit={submit}>
            <h2>Tell us what you think</h2>
            <div className="chips" role="group" aria-label="What kind of feedback">{KINDS.map(([id, label]) => <button key={id} type="button" aria-pressed={kind === id} onClick={() => setKind(id)}>{label}</button>)}</div>
            <label>{ASK[kind]}<textarea rows={4} maxLength={2000} required value={text} onChange={(e) => setText(e.target.value)} /></label>
            <p role="alert" className="wrong">{how === "failed" && "That didn't send. Your words are still here, so please try again."}</p>
            <div className="row"><button className="btn" disabled={!text.trim() || how === "sending"}>{how === "sending" ? "Sending" : "Send"}</button><button className="btn plain" type="button" onClick={() => dialog.current?.close()}>Not now</button></div>
          </form>
        )}
      </dialog>
    </>
  );
}

const SCORES = [["very", "Very disappointed"], ["somewhat", "A little"], ["not", "Not at all"]] as const;
/** One question, after the app has helped a few times. At most once a month. */
export function OneQuestion() {
  const due = useSyncExternalStore(subscribe, shouldAsk, () => false);
  const [score, setScore] = useState<Said["score"]>(null);
  const [text, setText] = useState("");
  const [how, setHow] = useState<"asking" | "thanks" | "failed" | "closed">("asking");
  if (how === "closed" || (!due && !score)) return null;
  const close = () => { markAsked(); setHow("closed"); };
  // Sent once, with the reason if they give one, so nobody is counted twice.
  const finish = async (words: string) => { const ok = await send({ kind: "score", score, text: words }); if (ok) markAsked(); setHow(ok ? "thanks" : "failed"); };
  return (
    <section className="question card" aria-label="A question">
      <button className="shut" type="button" aria-label="Close" onClick={() => (score && how !== "thanks" ? void finish("").then(close) : close())}>×</button>
      <b role="status">{how === "thanks" ? "Thank you. That helps." : score ? "Thanks. What's the main reason?" : `How would you feel if you couldn't use ${config.name} any more?`}</b>
      {!score && <div className="chips">{SCORES.map(([id, label]) => <button key={id} type="button" onClick={() => setScore(id)}>{label}</button>)}</div>}
      {score && how !== "thanks" && <form className="form" onSubmit={(e) => { e.preventDefault(); void finish(text); }}>
        <textarea aria-label="The main reason" rows={2} maxLength={2000} value={text} onChange={(e) => setText(e.target.value)} />
        <p role="alert" className="wrong">{how === "failed" && "That didn't send. Please try again."}</p>
        <div className="row"><button className="btn small">Send</button><button className="btn plain small" type="button" onClick={() => void finish("")}>Skip</button></div>
      </form>}
    </section>
  );
}
