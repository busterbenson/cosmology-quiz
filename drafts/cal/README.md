# Cal the Cosmechanic • December 27, 2026

This draft preserves the two homepage galleries, the atlas and the playable Cal prototype. It uses the 107 cosmologies and adaptive quiz from the v3-foundation branch. It has no production route.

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
