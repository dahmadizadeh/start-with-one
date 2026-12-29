---
name: launch
description: Get an app made with Start With One ready to go online and put it live. Covers the privacy page, terms, Google sign-in, email, keys and a final check. Use when someone wants to launch, deploy, publish or share their app.
---

# Launch

Run `npm run launch-check` first. It lists what's ready and what isn't. Work down the list, doing everything you can and asking only for what needs them.

| Step | Who |
|---|---|
| Name, words, icon, share picture | You, from `src/app.config.ts` |
| Privacy page and terms | You draft, **they read and approve** |
| Creating accounts, accepting terms, adding a card | Them |
| Google sign-in | Together, with the `google-login` skill |
| Security and privacy checks | You |
| Going live | You, **after they say yes** |

## Privacy page and terms
1. Read the app's code. List every kind of data it takes in and every company it goes to.
2. Make `services` and `collects` in `src/app.config.ts` match exactly. Fill in `contact` and `legal` with what they tell you. Never guess a name, place or address.
3. Open `/privacy` and `/terms` and ask them to read both. Change `legal.reviewed` to `true` only after they say they've read them.
4. Say plainly: this is a careful draft, not legal advice. If the app handles health, money, children's or other sensitive data, or charges people, a lawyer should look first.

## Email
Supabase's built-in email is for testing and won't reach most people. Before strangers sign up with a password, connect an email service in Supabase under Authentication, Emails. This usually needs a domain they own. Google sign-in works without it.

Once it's connected, change two templates under Authentication, Emails, so an email app that checks links can't use them up first. In each, replace `{{ .ConfirmationURL }}` in the link:
- **Confirm sign up:** `{{ .SiteURL }}/confirm?token_hash={{ .TokenHash }}`
- **Reset password:** `{{ .SiteURL }}/reset?token_hash={{ .TokenHash }}`

Then test both with a real email address.

## Going live
1. Run `npm run check` and `npm run build`. Both must pass.
2. Add the settings to Vercel, for Production. **Never add `SUPABASE_SECRET_KEY`.** Tell them if anything costs money. Vercel's free plan is for personal, non-commercial use, so an app that charges people needs a paid plan.
3. Say what will become public and at what address, and ask for a clear yes. Then deploy.
4. In Supabase, under Authentication, URL Configuration, set the site address and allow both `https://<address>/**` and `http://localhost:3000/**`.
5. Run `npm run launch-check -- https://<address>`. Then sign up as a stranger would, in a private window, and check that feedback shows up in `/admin`.
6. Make Claude's database connection read-only, now that real people's data is in it: add `&read_only=true` to the supabase address in the app's `.mcp.json`. Take it off only while making a change they've agreed to.
7. Tell them Supabase can pause a free project after about a week with little use. If the app stops working, they can restore it from the Supabase dashboard. A paid plan doesn't pause.
8. Only say it's live once you've seen it work.

Then: "Who's the first person you'll send this to?" It should be their One.
