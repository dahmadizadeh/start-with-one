# How to work in this app

The person building this may not be technical. Explain in plain words, and ask before anything that costs money, deletes data or goes public.

## Start with one
- Read `/admin` thinking first: who is the One, and what problem did they describe? If you don't know, ask once.
- Build the smallest thing that solves it for that person. Don't add a feature nobody has asked for without saying so.

## Where things are
- `src/app.config.ts`: the name, words, colour, contact, and **what the app collects and who it shares it with**. The home page, icons, share picture, privacy page and terms all read it.
- `src/app/app`: what people see once they're logged in. Build the product here.
- `src/app/admin`: the Road to One. Only for admins.
- `src/lib/person.ts`: `getPerson()` says who is logged in. Call it in every page, route and server action that touches private data.
- `supabase/migrations`: the database. Never edit a migration that has already run. Add a new one.
- `src/lib/usage.ts`: what gets counted, and how it's cleaned first.

## Rules
1. **Next.js 16 differs from what you remember.** Read the guide in `node_modules/next/dist/docs/` before writing Next.js code.
2. **Every new table** gets row-level security, only the grants it needs, and a test in `src/lib/rules.test.ts` proving one person can't read another's rows.
3. **Every new service or kind of data** goes in `app.config.ts` in the same change, or the privacy page becomes untrue. Set `legal.reviewed` back to `false` so the person reads it again. A test catches the common services.
4. **Count what people do, never what they wrote.** Call `track("thing_done")` with no names, words or ids. Call `useful()` when the app has really helped someone.
5. **Every new page** goes in `PAGES` in `usage.ts`. A test catches it if you forget.
6. **Secrets** stay in `.env.local` and Vercel. Never print them, commit them, or give them a `NEXT_PUBLIC_` name.
7. Run `npm run check` before saying something works. Run `npm run launch-check` before going live.
8. Going live needs a clear yes from the person, each time.
