import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import config from "@/app.config";
import { undeclared } from "./legal";
import { exampleRoad, nextStep, state, wouldMissIt, type Road } from "./road";
import { cleanEvent, cleanUrl, maskAttribute, pageOf, readFeedback, timeToAsk } from "./usage";

describe("the app tells the truth about itself", () => {
  it("names every service it uses on the privacy page", () => {
    const { dependencies } = JSON.parse(readFileSync("package.json", "utf8"));
    expect(undeclared(Object.keys(dependencies), config.services), "Turn these on in app.config.ts, then read /privacy again").toEqual([]);
    expect(undeclared(["stripe", "react"], { ...config.services, stripe: false })).toEqual(["stripe"]);
  });
  it("knows every page, so none is counted as something else", () => {
    const pages = readdirSync("src/app", { withFileTypes: true }).filter((d) => d.isDirectory() && !/^(api|auth|[(_@])/.test(d.name)).map((d) => `/${d.name}`);
    expect(pages.filter((p) => pageOf(p) === "/other"), "Add these to PAGES in usage.ts").toEqual([]);
  });
  it("has a colour white text can be read on", () => {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(config.color.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    expect(1.05 / (0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05), "Choose a darker colour").toBeGreaterThanOrEqual(4.5);
  });
});

describe("what's counted never says who or what", () => {
  it("keeps the kind of page and drops the rest", () => {
    expect(["/", "/app/invoice-9f3a", "/secret/x", "/reset?code=abc"].map(pageOf)).toEqual(["/", "/app/[id]", "/other", "/reset"]);
    expect(cleanUrl("https://a.com/confirm?code=abc&utm_source=x", "https://a.com")).toBe("https://a.com/confirm?utm_source=x");
    expect(cleanEvent({ title: "Ana's invoice", value: "No customer called Ana Smith (ana@x.com)", $pathname: "/app/ana" }, "https://a.com")).toEqual({ title: "", value: "Message hidden", $pathname: "/app/[id]" });
    expect([maskAttribute("alt", "Ana"), maskAttribute("class", "card")]).toEqual(["", "card"]);
  });
  it("checks feedback, and asks at most once a month", () => {
    expect(readFeedback({ kind: "idea", text: " more ", page: "/app/ana" })).toEqual({ kind: "idea", score: null, text: "more", page: "/app/[id]" });
    expect([readFeedback({ kind: "idea", text: " " }), readFeedback({ kind: "score", score: "great" }), readFeedback(null)]).toEqual([null, null, null]);
    expect([timeToAsk(3, null, 0), timeToAsk(4, null, 0), timeToAsk(4, 0, 86_400_000)]).toEqual([false, true, false]);
  });
});

describe("the road", () => {
  const now = Date.parse("2027-01-15T12:00:00Z"), road = exampleRoad(now), [maya, tom] = road.users;
  const step = (change: Partial<Road>) => nextStep({ ...road, users: [maya], notes: [], ...change }, now).do;
  it("always starts with one person", () => expect(step({ one: null })).toBe("Name one person with this problem."));
  it("puts someone stuck first, then people you've never talked to", () => {
    const problem = { ...road.notes[1], kind: "problem" as const, answered: false };
    expect(step({ users: road.users, notes: [problem] })).toBe("Write back to Tom.");
    expect(step({ users: road.users })).toBe("Talk to Ines.");
  });
  it("then asks for a conversation, something real, and the people who left", () => {
    expect(step({ talks: [] })).toBe("Have a conversation with Maya.");
    expect(step({ talks: [{ ...road.talks[0], on: "2027-01-01" }] })).toBe("Have a conversation with Maya.");
    expect(step({ one: { ...road.one!, gave: "nothing" } })).toBe("Ask Maya for something real.");
    expect(step({ users: [maya, tom] })).toBe("Ask Tom what happened.");
    expect(step({ users: [] })).toBe("Get Maya using it.");
    expect(step({})).toBe("Fix the thing you've heard most.");
  });
  it("counts each person's latest answer once", () => {
    const [a] = road.notes, old = { ...a, score: "not" as const, at: "2026-01-01T00:00:00Z" };
    expect(wouldMissIt([a, old])).toEqual({ answers: 1, very: 1, percent: 100 });
    expect(wouldMissIt([])).toEqual({ answers: 0, very: 0, percent: 0 });
    expect(state(tom, now)).toBe("Went quiet");
  });
});
