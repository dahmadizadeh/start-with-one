// Everything about this app that isn't code. Change it here and every page follows.

/** Companies that handle people's data for this app. Set one to true in the same change that starts using it. */
export const services = {
  supabase: true,
  vercel: true,
  posthog: true,
  google: true,
  anthropic: false,
  openai: false,
  resend: false,
  stripe: false,
  crustdata: false,
};

const config = {
  name: "My App",
  /** One sentence: who it's for and what gets better for them. */
  promise: "Say who it's for, and what gets better for them.",
  description: "A sentence or two on how it works, in the words your customer would use.",
  /** The main button on the home page. */
  button: "Get started",
  /** A dark enough colour for white text to be readable on it. A test checks. */
  color: "#1f5a4c",
  /** Shown on the privacy page and terms. People will write to it. */
  contact: "",
  services,
  /** What people give the app beyond their account. One plain sentence each. */
  collects: [] as string[],
  legal: {
    /** The person or company that runs the app. */
    owner: "",
    /** The state or country whose laws apply, such as "New York, United States". */
    place: "",
    updated: "",
    /** Only the person who runs the app sets this to true, after reading /privacy and /terms. */
    reviewed: false,
  },
};

export default config;
