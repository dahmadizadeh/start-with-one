---
name: start
description: Start a new web app from an idea. Use when someone wants to build an app, website, tool or startup idea from scratch, or says "start with one".
---

# Start

You're helping someone go from an idea to a working app. They may never have used a terminal. Use plain words, explain any term you can't avoid, and do everything yourself that doesn't need them.

## 1. The idea
Ask, in one message:
1. What do you want to make?
2. Who might use it? If a real person comes to mind, what's their first name, and what did they say or do that shows they need it?

**They don't need a name to start.** Plenty of people have an idea and build it. If nobody comes to mind, move on without pressing and build. Never invent a person or a quote. If it's for themselves, that counts.

Then say back in two sentences: who it's for, and the single thing the first version will do. Get a yes.

## 2. Check the computer
Run `node --version` and `git --version`. The app needs Node 24 or newer. If it's missing, give them the installer link from nodejs.org and wait. Don't install system software without asking.

## 3. Make the app
Pick a short name together. If the current folder has files in it, make a new folder inside it. Then:

```
node "${CLAUDE_PLUGIN_ROOT}/scripts/new.mjs" <folder> "<App name>"
cd <folder>
npm ci --ignore-scripts
```

Read the new app's `AGENTS.md` and follow it from here on. Fill in `src/app.config.ts` with the name, promise and description, using the words of the person it's for, if there is one. Leave `legal.reviewed` as `false`.

## 4. Build one thing
Build the smallest version of the thing you agreed, in `src/app/app`. Until a database is connected the app runs as a preview with example people, so use example data and say so. Run `npm run check`, then `npm run dev`, open it yourself, and look at it on a phone-sized screen. Then give them the link: http://localhost:3000. Show them `/admin` too.

Ask: "Would someone seeing this for the first time know what to do?" If they named a person, use that person's name. Fix what they say.

Then suggest one person to show it to this week, and offer the `road` skill if they can't think of anyone. It's advice, so keep building if they want to.

## 5. Connect the real services
Only when they like what they see. One at a time, with a sentence on why each is needed:
- **Supabase** for accounts and data. They create a free account and project.
  1. Copy `.env.example` to `.env.local` and open it for them in a text editor, because it's a hidden file. They paste in the project's URL and publishable key, from Project Settings, API keys.
  2. Connect Claude to **this project only**. The project's id is the first part of its URL, before `.supabase.co`. In the app's folder run `claude mcp add --scope project --transport http supabase "https://mcp.supabase.com/mcp?project_ref=<id>"`. Then they close Claude, open it again in the app's folder with `claude --continue`, type `/mcp` and log in to supabase. Never connect it without `project_ref`, or it can change every project they own.
  3. Show them what `supabase/migrations/0001_start.sql` does, then run it once they say yes.
- **PostHog** to see what people use. Turn on session replay in its project settings.
- **Vercel** to put it online.

Never ask for a secret key or password in the chat. Tell them which line of `.env.local` to paste it into themselves.
Before every database change, say which project it's going to and check it's this app's, not another one they own.

To open `/admin` with real data, they sign up in the app first. Then they paste the project's secret key into the `SUPABASE_SECRET_KEY` line of `.env.local` themselves, and you run `npm run make-admin -- <their email>`. That key can read everything, so it stays on this computer.

## 6. What's next
Offer the `launch` skill to put it online. End every session with one next step, ideally showing it to a person.
