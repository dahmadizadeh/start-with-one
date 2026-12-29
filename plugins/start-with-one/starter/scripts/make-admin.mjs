// Lets one person open /admin. Usage: npm run make-admin -- you@example.com
import { createClient } from "@supabase/supabase-js";
import { settings } from "./settings.mjs";

const s = settings(), email = process.argv[2];
if (!email) { console.error("Usage: npm run make-admin -- you@example.com"); process.exit(1); }
if (!s.url || !s.secret) { console.error("Add SUPABASE_URL and SUPABASE_SECRET_KEY to .env.local first."); process.exit(1); }
const { data, error } = await createClient(s.url, s.secret, { auth: { persistSession: false } }).rpc("make_admin", { person_email: email });
if (error) { console.error("That didn't work:", error.message); process.exit(1); }
console.log(data ? "Done. Open /admin." : "Nobody with that email has signed up and confirmed it yet. Sign up in the app first.");
process.exit(data ? 0 : 1);
