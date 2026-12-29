// Counts what people use, in the browser. See usage.ts for what is and isn't sent.
import type { PostHog } from "posthog-js/dist/module.no-external";
import { POSTHOG_HOST, POSTHOG_KEY } from "./analytics-env";
import { cleanEvent, cleanUrl, maskAttribute, pageOf, timeToAsk, type Props } from "./usage";

const OFF = "app-no-counting", USED = "app-useful", ASKED = "app-asked-at";
const read = (key: string) => { try { return localStorage.getItem(key); } catch { return null; } };
const write = (key: string, value: string | null) => { try { if (value === null) localStorage.removeItem(key); else localStorage.setItem(key, value); } catch { /* private windows */ } };

let client: PostHog | null = null, started = false;
let queue: ((p: PostHog) => void)[] = [];
const listeners = new Set<() => void>();
const tell = () => listeners.forEach((f) => f());

/** The browser itself says no, which we never override. */
export const browserSaysNo = () => navigator.doNotTrack === "1" || (navigator as { globalPrivacyControl?: boolean }).globalPrivacyControl === true;
export const optedOut = () => read(OFF) !== null || browserSaysNo();
export const analyticsOn = () => Boolean(POSTHOG_KEY);

const withClient = (f: (p: PostHog) => void) => { if (client) f(client); else if (started && queue.length < 200) queue.push(f); };

/** Loads PostHog once the page has settled. Its code ships with ours, so no outside script runs next to anyone's data. */
export function startAnalytics() {
  if (started || !POSTHOG_KEY || optedOut()) return;
  started = true;
  const load = async () => {
    try {
      const [{ default: posthog }] = await Promise.all([import("posthog-js/dist/module.no-external"), import("posthog-js/dist/posthog-recorder")]);
      if (!started) return;
      const home = location.origin;
      posthog.init(POSTHOG_KEY, {
        api_host: POSTHOG_HOST,
        ui_host: "https://us.posthog.com",
        defaults: "2026-08-30",
        persistence: "localStorage", // no cookies
        person_profiles: "identified_only",
        disable_external_dependency_loading: true,
        // We name each thing we count. Nothing is picked up from the page by itself.
        autocapture: false, capture_pageview: false, capture_pageleave: true, capture_heatmaps: false, capture_dead_clicks: false, rageclick: false,
        capture_exceptions: true, disable_surveys: true,
        before_send: (event) => event && { ...event, properties: cleanEvent(event.properties, home), $set: cleanEvent(event.$set, home), $set_once: cleanEvent(event.$set_once, home) },
        session_recording: {
          maskAllInputs: true, maskTextSelector: "*", maskAttributeFn: maskAttribute, blockSelector: "img, video, iframe",
          recordHeaders: false, recordBody: false, captureJsonLd: false, captureCanvas: { recordCanvas: false },
          maskCapturedNetworkRequestFn: (r) => ({ ...r, name: r.name ? cleanUrl(r.name, home) : r.name, requestBody: undefined, responseBody: undefined, requestHeaders: undefined, responseHeaders: undefined }),
        },
        enable_recording_console_log: false,
      });
      client = posthog;
      queue.forEach((f) => f(posthog));
    } catch { /* blocked or offline: the app works the same */ }
    queue = [];
  };
  if (document.readyState === "complete") setTimeout(load, 0);
  else window.addEventListener("load", () => setTimeout(load, 0), { once: true });
}

/** Turns counting off or back on for this browser. */
export function setCounting(on: boolean) {
  write(OFF, on ? null : "1");
  if (on) { client?.opt_in_capturing(); startAnalytics(); }
  else { client?.stopSessionRecording(); client?.opt_out_capturing(); if (!client) started = false; queue = []; }
  tell();
}

/** Counts one thing someone did. Never pass words they wrote, names or ids. */
export const track = (name: string, props: Props = {}) => withClient((p) => p.capture(name, { ...props, page: pageOf(location.pathname) }));
/** Remembers in this browser that the app helped, so we know when to ask how it's going. */
export function noteUseful() { write(USED, String(Number(read(USED) ?? 0) + 1)); tell(); }
export const trackPage = () => track("$pageview");
/** Who this is, by id only, so visits before and after signing up count as one person. */
export const identify = (id: string, props: Props) => withClient((p) => p.identify(id, props));
/** At log out, so the next person on this computer isn't mixed up with this one. */
export function forgetPerson() { client?.reset(); write(USED, null); write(ASKED, null); }

export const subscribe = (f: () => void) => { listeners.add(f); return () => { listeners.delete(f); }; };
export const shouldAsk = () => timeToAsk(Number(read(USED) ?? 0), read(ASKED) === null ? null : Number(read(ASKED)), Date.now());
export const markAsked = () => { write(ASKED, String(Date.now())); write(USED, null); tell(); };
