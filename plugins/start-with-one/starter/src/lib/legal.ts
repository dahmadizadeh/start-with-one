// What each company does with people's data, in plain words. The privacy page is built from this.
import type { services } from "@/app.config";

export type Service = keyof typeof services;
export const ABOUT: Record<Service, { name: string; does: string }> = {
  supabase: { name: "Supabase", does: "stores accounts and what you save" },
  vercel: { name: "Vercel", does: "runs the website" },
  posthog: { name: "PostHog", does: "shows us which parts of the app people use" },
  google: { name: "Google", does: "logs you in, if you choose it" },
  anthropic: { name: "Anthropic", does: "provides Claude, the AI that reads what you ask it to" },
  openai: { name: "OpenAI", does: "provides the AI that reads what you ask it to" },
  resend: { name: "Resend", does: "sends our emails, so it sees your email address" },
  stripe: { name: "Stripe", does: "takes payments. We never see your full card number" },
  crustdata: { name: "Crustdata", does: "looks up public information about companies and people" },
};

/** If one of these is installed, people's data probably goes there. */
export const PACKAGES: Record<string, Service> = {
  "@supabase/supabase-js": "supabase", "posthog-js": "posthog", "posthog-node": "posthog", "@anthropic-ai/sdk": "anthropic", "@ai-sdk/anthropic": "anthropic",
  openai: "openai", "@ai-sdk/openai": "openai", resend: "resend", stripe: "stripe", "@stripe/stripe-js": "stripe",
};
/** Services this app uses but doesn't admit to. */
export const undeclared = (installed: string[], on: Record<Service, boolean>) => [...new Set(installed.flatMap((p) => (PACKAGES[p] && !on[PACKAGES[p]] ? [PACKAGES[p]] : [])))];
