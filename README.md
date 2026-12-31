# Start With One

Go from an idea to a live web app, then get it to one real person who needs it.

This is a pack for [Claude Code](https://code.claude.com). It gives Claude a working starter app and the steps for building, launching and learning from it, so someone who has never coded can do it by talking.

## Start

```
claude plugin marketplace add dahmadizadeh/start-with-one
claude plugin install start-with-one@start-with-one
```

Then open an empty folder, run `claude`, and type `/start-with-one:start`.

## What's inside

| Type this | What it does |
|---|---|
| `/start-with-one:start` | Asks what you want to make, sets up the app and builds the first thing |
| `/start-with-one:launch` | Privacy page, terms, final checks, and going live after you say yes |
| `/start-with-one:google-login` | Walks you through "Continue with Google", one screen at a time |
| `/start-with-one:calls` | Gets you ready to talk to a user, lets you practice, and scores the call after |
| `/start-with-one:road` | Who's using it, who went quiet, and what to do next |
| `/start-with-one:gtm` | Plans how to get users: who to sell to, which channels and events to try, who to contact or invite to dinner. Drafts the messages, and learns from your calls |
| `/start-with-one:add-mcp` | Lets Claude use your app |

The starter app has accounts, a database where each person's data is private, feedback, privacy-safe analytics, a privacy page and terms built from what the app really does, and `/admin`, the Road to One. It uses Next.js, Supabase, Vercel and PostHog, and you make your own account with each.

It connects Claude to Vercel and PostHog, and later to Supabase, but only to the one project your app uses. Each asks you to log in the first time, and you can skip any of them. The pack itself collects nothing.

The legal pages are careful drafts, not legal advice.
