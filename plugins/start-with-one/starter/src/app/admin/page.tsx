import { notFound } from "next/navigation";
import config from "@/app.config";
import { AppFrame } from "@/components/Frame";
import { OneForm, TalkForm } from "@/components/RoadForms";
import { loadRoad } from "@/lib/load-road";
import { mustBePerson } from "@/lib/person";
import { nextStep, state, wouldMissIt } from "@/lib/road";
import { markAnswered } from "./actions";

export const metadata = { title: "Road to One", robots: { index: false } };
export const dynamic = "force-dynamic";

const day = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
const SCORE = { very: "Would be very disappointed without it", somewhat: "Would be a little disappointed without it", not: "Wouldn't miss it" };
const KIND = { idea: "Idea", problem: "Something's wrong", love: "Likes it", score: "Answer" };

export default async function Admin() {
  const person = await mustBePerson();
  if (!person.admin) notFound();
  // eslint-disable-next-line react-hooks/purity -- this page is made fresh for each visit
  const now = Date.now(), road = await loadRoad(person, now);
  const { one, users, notes, talks } = road, step = nextStep(road, now), miss = wouldMissIt(notes);
  return (
    <AppFrame person={person}>
      <section className="next"><p>Do this next</p><h1>{step.do}</h1><p>{step.why}</p></section>
      <div className="two">
        <section className="card">
          <h2>Your One</h2>
          {one ? <><p className="who">{one.name}</p><p>{one.problem}</p>{one.words && <blockquote>&ldquo;{one.words}&rdquo;</blockquote>}<details><summary>Change this</summary><OneForm one={one} /></details></> : <><p>Who is the one person {config.name} is for?</p><OneForm one={null} /></>}
        </section>
        <section className="card">
          <h2>Would they miss it?</h2>
          {miss.answers ? <><p className="who">{miss.very} of {miss.answers}</p><p>would be very disappointed without {config.name}. {miss.answers < 10 ? "It's early, so read their reasons and ignore the percentage." : `That's ${miss.percent}%. 40% is a common sign that you've made something people need.`}</p></> : <p>Nobody has answered yet. People are asked once {config.name} has helped them four times.</p>}
        </section>
      </div>
      <section>
        <h2>People</h2>
        {users.length ? <div className="scroll"><table><thead><tr><th>Name</th><th>Now</th><th>Times it helped</th><th>Last here</th><th>Talked to them</th></tr></thead><tbody>
          {users.map((u) => <tr key={u.id}><td><a href={`mailto:${u.email}`}>{u.name}</a></td><td>{state(u, now)}</td><td>{u.useful}</td><td>{day(u.seen)}</td><td>{u.talked ? "Yes" : "Not yet"}</td></tr>)}
        </tbody></table></div> : <p>Nobody has signed up yet. That&apos;s fine. You only need one.</p>}
      </section>
      <section>
        <h2>What they told you</h2>
        {notes.length ? <ul className="notes">{notes.map((n) => <li className="card" key={n.id}><p><b>{n.name}</b> <span className="quiet">{KIND[n.kind]}, {day(n.at)}</span></p>{n.score && <p>{SCORE[n.score]}</p>}{n.text && <blockquote>&ldquo;{n.text}&rdquo;</blockquote>}
          {n.answered ? <p className="quiet">You wrote back</p> : <form className="row" action={markAnswered}><input type="hidden" name="id" value={n.id} />{n.email.includes("@") && <a className="btn small" href={`mailto:${n.email}`}>Write back</a>}<button className="btn plain small">Mark as answered</button></form>}</li>)}</ul> : <p>No feedback yet.</p>}
      </section>
      <section>
        <h2>Conversations</h2>
        <details className="card"><summary>Add a conversation</summary><TalkForm users={users.map(({ id, name }) => ({ id, name }))} today={new Date(now).toISOString().slice(0, 10)} /></details>
        {talks.length > 0 && <ul className="notes">{talks.map((t) => <li className="card" key={t.id}><p><b>{t.person}</b> <span className="quiet">{day(t.on)}</span></p><p>{t.said}</p></li>)}</ul>}
      </section>
    </AppFrame>
  );
}
