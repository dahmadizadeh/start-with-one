---
name: google-login
description: Set up "Continue with Google" for an app made with Start With One, step by step through the Google Cloud console and Supabase. Use when someone wants Google sign-in or is stuck on the OAuth consent screen.
---

# Continue with Google

The code is already there. The button appears by itself once Google is on in Supabase. The person does the clicking, and you give them the exact text for each box. Go one screen at a time and wait for "done".

**Before you start:** the app must be online with a home page that says what it does, plus `/privacy` and `/terms`. Google asks for all three.

1. **console.cloud.google.com:** make a project with the app's name.
2. **Google Auth Platform, Branding:** app name, support email, home page `https://<address>`, privacy policy `https://<address>/privacy`, terms `https://<address>/terms`. Add the address as an authorized domain. Google wants a domain they own, so a free `vercel.app` address may be refused for branding. If it is, sign-in can still be tested.
3. **Audience:** External.
4. **Data access:** only `openid`, `userinfo.email` and `userinfo.profile`. Don't add others. Gmail, Drive or Calendar access starts a long review.
5. **Clients, Create client, Web application:**
   - Authorized JavaScript origins: `https://<address>` and `http://localhost:3000`
   - Authorized redirect URI: copy the callback URL from Supabase, under Authentication, Sign In / Providers, Google
6. **Supabase, same screen:** turn Google on. They paste the client ID and secret there themselves, never in this chat.
7. **Supabase, URL Configuration:** site URL `https://<address>`, and allow `https://<address>/**` and `http://localhost:3000/**`.
8. **Back in Google, Audience:** publish the app, so it isn't limited to testers. With only the three permissions above, full verification isn't required. Showing their name and logo on Google's screen needs a separate brand check that can take a few days.

Then test it: open `/login` in a private window, continue with Google, and land in the app. "redirect_uri_mismatch" means step 5's callback isn't exactly what Supabase shows.

Google changes these screens. If something doesn't match, read https://supabase.com/docs/guides/auth/social-login/auth-google and follow that.
