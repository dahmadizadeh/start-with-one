# The board

One private page per project, from `assets/board.html`. It shows what to do next, people, market, in person and what calls taught us.

**With a claude.ai artifacts tool:** publish the file as a new artifact named "<Project> GTM board", declare `db` and `downloads`, then write the records below. Later runs read and update records; don't publish a second board. Save its link in the project folder.

**Without one:** copy the file into the project folder, put the same data in the page's `seed` block and open it in a browser. It's read-only that way.

It holds real people's details, so keep it private. It never sends anything.

## Records
`board/main`
```
{ project, updated, mode, kind, buyer, trigger, approach, positioning, stage,
  goal: { text, by, steps: [ { label, target, actual, guess: true } ] },
  next: [ "..." ],
  size: [ { label, count, note } ],            // widest first
  channels: [ { name, status: "testing|next|later|stopped", test, cost, stop } ],
  events: [ { name, when, where, call: "go|maybe|skip", why, url } ],
  dinner: { title, city, when, question, budget, invite },
  learned: [ { date, heard, changed } ] }
```
`people/<short-name>`
```
{ name, role, company, city, linkedin, email, said, source, channel: "email|linkedin|other",
  subject, message, draft, status, intensity, dinner, order, note,
  segment, foundBy, version, sentAt, followUpAt }
```
`status`: ready, sent, replied, call, customer, later, no. The page stamps `sentAt` and sets `followUpAt` a week on. Only the user or real evidence (a sent email, a reply) moves it. `draft` links to the email draft. `dinner: true` puts them on the guest list. `intensity` comes from calls only.

`calls/<date-name>`
```
{ person, date, intensity, outcome, words, trigger, workaround, objection, gave }
```
When updating people, merge the changed fields so the user's own edits stay.
