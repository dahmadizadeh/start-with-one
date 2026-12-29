// Set by the PostHog integration on Vercel. With no key, nothing is counted and nothing is loaded.
export const POSTHOG_KEY = (process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN || process.env.NEXT_PUBLIC_POSTHOG_KEY || "").trim();
export const POSTHOG_HOST = (process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://us.i.posthog.com").trim();
