# Integrating Cal the Cosmechanic

## Copy this note into the integration session

```text
Please integrate the Cal prototype into the current Cosmology Quiz.
Start with drafts/cal/README.md on the drafts/cal-cosmechanic branch
of busterbenson/cosmology-quiz. It explains the decisions and how to
run the prototype.

Keep Night Owl Cal as the default at all hours. Preserve his expressions,
voice and different reactions to uncertainty, skipped questions and
changes in the stars. Keep the adaptive questions, scoring and field guide.

Preserve the interactive sky, Back and the ability to revise earlier
answers from Our conversation. Keep the ending short, with the star
and match selections in sync. Put download and email behind See full results.

Use the prototype as a reference and adapt the implementation as needed.
Keep all changes in draft for review, including the email form.
Please leave production untouched.
```

**Start here.** Bring the conversation, the interactive sky and the short ending into the current quiz. Keep its adaptive questions, scoring and field guide. Work on a draft. The email change is for review only. Leave production untouched.

[Play the private prototype](https://cosmology-twelve-bb-27.busterbenson.chatgpt.site/sky.html) · [Compare expressions](https://cosmology-twelve-bb-27.busterbenson.chatgpt.site/sky.html#calm) · [Run locally](#run-locally)

[Playtest and scoring diagnosis](PLAYTEST-2026-12-27.md) · Ten answers, intended meanings and fixed-path scoring experiments.

### What the player experiences

- **“107 cosmologies. Which ones feel like home?”** People can recognize themselves in several. Use “cosmologies” throughout. Let people explore before answering. Keep one continuous dark page with the sky on the left, above the conversation on mobile. Leave the stars in place so people can learn their way around.
- **A conversation you can revise.** Put ← Back beside the question count. Restore the previous selection, including multiple choices. “Our conversation” lets you revisit any answer. Explain that revising clears later turns because the next question depends on earlier answers. Recompute the sky and Cal’s reactions from the revised history.
- **Show what changed.** Reply animates the affected stars. “Replay star changes” belongs below the sky and repeats only the animation. A tap on a star reveals its description and a way into the field guide.
- **Keep the first ending short.** Cal gets one closing line. Show “Which feel like home?”, the strongest matches with short descriptions, and **See full results**. Preserve ties. Highlight the same selection in the list and sky. Tapping a row returns to the sky. Exploring outside the list leaves the ranking intact. If nothing rose above baseline, show the open sky and offer revision.

### How to write Cal

**Night Owl Cal** (the purple night-shift look) hosts at every hour. He greets you with direct eye contact. Keep the other looks in the workshop. [sky.mjs](sky.mjs) draws 24 SVG expressions. [logic.mjs](logic.mjs) chooses his lines and poses from answer history. No model call is needed. His opinions never change the score.

Cal can maintain a universe but can’t settle on a belief. He envies certainty and does his arithmetic in pencil. Let a compliment turn into a tiny confession. A callback should refer to something the player actually said. Read each line aloud once. If the joke needs explaining, cut it.

| What happens | What Cal notices |
| --- | --- |
| Ordinary answers | Start encouraging. Describe visible trends, avoid early winners and lists of unfamiliar names. Let a real reversal force him to reach for the eraser. Reserve escalating panic and the rare uncensored outburst for large late shifts. Land gently on turns nine and ten. |
| “I’m not sure” | He finds a kindred spirit. “Oh, you too?” is Shy, a small warm smile. Blushing comes later with eye contact. Let him get fond of you. End with Touched and “Can I be honest? I feel like I found a kindred spirit.” |
| Skip | He takes your side against the writers. “They asked for my feedback. I picked ‘Skip.’” sets up his notes for a meeting he no longer gets invited to. Keep gossip fictional. |
| Both | Count them separately. With at least three of each, he offers to write questions together. Neither needs a report that nothing changed. |

### Integration boundary

Use [sky.mjs](sky.mjs) and [sky.css](sky.css) as references alongside [the current quiz](../../v3/site/quiz.mjs). Keep the galleries out of the player flow. The prototype opens the existing results page with match IDs and encoded star levels in the URL fragment. Anyone with that URL can see the chart. It carries no individual answers. When integrating in the same app, prefer passing the existing quiz state to the full results view so answer details survive.

**Download works on the existing shared view. Email is draft-only.** [keepsake.mjs](../../v3/site/keepsake.mjs) recognizes the extra `~cal` marker and reuses the opt-in form. Test against the draft build before release. No email was sent. Check mobile and desktop, star ↔ list selection, Back and revision, all skips, all unsure, alternating answers, and an ordinary finish.

## Run locally

From the repository root, use Node 20+ and Python 3.

```sh
node drafts/cal/prepare.mjs
python3 -m http.server 8080 --bind 127.0.0.1 --directory drafts/cal/preview
```

The preparation step rebuilds the generated v3/dist files and copies the dependencies into the ignored preview directory. No login, credentials or external packages are needed.

- [Play the quiz](http://127.0.0.1:8080/sky.html). Responses stay in memory. Reloading resets the quiz.
- [Compare Cal’s three looks and 24 expressions](http://127.0.0.1:8080/sky.html#cal). Use #wistful, #baffled, #intrigued, #envious, #embarrassed, #giggle, #touched, #blush, #smitten, #wink, #whisper or #sideeye for specific poses. Pip and Dot are also available.
- [Original 12](http://127.0.0.1:8080/) and [second round of 10](http://127.0.0.1:8080/round2.html). The galleries save favorites locally. Their quiz buttons point to the public quiz.
- [Explore the atlas](http://127.0.0.1:8080/map.html).

## Where to continue

- sky.mjs contains the SVG artwork, expression picker, quiz interaction, star animations, answer history and revisions. sky.css styles the mobile and desktop layouts.
- logic.mjs runs the existing interview and scoring modules. Cal reacts to brightness changes, reversals and question history. His dialogue does not affect scores. Rare late reversals can trigger profanity.
- Cal is a meticulous, chronically uncertain mechanic who keeps score in pencil. Explicit uncertainty builds affection. Skips invite gossip about the question writers. All anecdotes are fictional. The last two turns should land gently.
- index.html, art.js and gallery.js hold the first round. round2.html and two.mjs hold the second. map.html uses the v3 atlas.
- To recheck the conversation paths after preparing the preview, run `node drafts/cal/check.mjs` from the repository root.
