---
name: add-mcp
description: Let Claude and other AI assistants use an app, by adding an MCP server to it. Use when someone wants to make an MCP, a Claude connector, or let an AI use their app's features.
---

# Let AI assistants use the app

An MCP server is a door that lets Claude use the app for someone, with that person's permission.

Check first: has a real person asked for this, and what would they say to Claude? Write down that sentence. It decides which tools to make.

1. Read the current guides before writing code, because this changes often: https://modelcontextprotocol.io and https://vercel.com/docs/mcp.
2. Start with **one or two tools that only read**. Name them the way a person would ask. Describe when to use each, and when not to.
3. Put it at `src/app/api/mcp`.
4. **Everyone signs in as themselves.** Use the app's own login (OAuth) and the database's rules, so a person only reaches their own data. Never one shared key, and never the Supabase secret key.
5. Anything that sends, deletes, pays or publishes needs its own tool, and the assistant must ask the person first.
6. Treat what comes in as untrusted. Check its size and shape, and limit how often it can be called.
7. Test: a visitor is refused, one person can't reach another's data, and it works from Claude with the sentence you wrote down.
8. Add it to the privacy page.
