# Cloudflare Workers Static Assets

The cosmology-quiz Worker uses Git integration with busterbenson/cosmology-quiz. Its production branch is v3-foundation, with previews disabled. The build root is v3. The build command is `node build-pages.mjs && node tests/site.mjs` and the deploy command is `npx wrangler@latest deploy`. Wrangler serves only dist according to wrangler.jsonc. The Worker handles opt-in API requests. PILOT binds to cosmology-quiz-pilot in D1. The scheduled cleanup runs hourly. The original Nuxt app is separate.

From the repository root run:

```sh
node v3/build-pages.mjs
node v3/tests/site.mjs
python -m http.server 8113 --directory v3/dist --bind 127.0.0.1
```

Optional separate terminal with Python Playwright and Chromium installed: `python v3/tests/pages.py`. Check back, reset, multi-selection, unsure, skips and a ten-turn completion on mobile and desktop after deployment. Confirm answers leave the tab only after pilot consent. Verify the workers.dev URL before retiring Vercel previews. Leave earlier versions and existing domains intact.

## Private review

Open /review. Set GOOGLE_CLIENT_ID in wrangler.jsonc vars to the public Google OAuth web client ID with the exact Worker origin authorized for JavaScript. No client secret is used. Only the verified owner account in the benson.fm Workspace can sign in. The owner address digest in wrangler.jsonc is an allowlist, not a secret. Sign out to revoke the browser session before its 30-day expiry. To revoke all sessions delete the reviewers rows. Run node tests/pilot.mjs before deploy.

Until configured, use the pairing statement from your own tab in the Cloudflare D1 console for cosmology-quiz-pilot. Refresh the review page. The private random token stays in session storage and the console only sees a digest. Approval expires after eight hours. Use Sign out on exit. Never approve an unsolicited pairing request. To revoke all approvals, remove rows from reviewers. Only the account owner should have D1 and deployment access.

Shared responses have no expiry. The original pilot-01 consent form was never published. Rate limits and reviewer grants expire independently. Withdrawal removes the active D1 entry. Infrastructure backup policies are separate. No identity is requested for research. Email is a separate opt-in. V2's Google Form and linked spreadsheet retain the address and shareable match URL. The quiz uses a one-hour address digest counter in D1 for throttling. Review Google Sheet access and retention before wider rollout. The Worker accepts same-origin requests on cosmology-quiz.com, www.cosmology-quiz.com and the existing workers.dev address. Email links use https://cosmology-quiz.com. Keep the workers.dev reviewer URL available for Google sign-in until any new reviewer origins are registered with Google.

## Constellation links

A pick is a personal preference among matched ideas. It does not alter the scores. Version pilot-03 records it only on pilot consent, as the single “picked” feedback entry. Empty feedback represents an open center. Before a copy or email action, the image is made in the browser. The share endpoint saves only ordered IDs and optional favorite under a digest of a random 192-bit token in skies. Links have no expiry. Anyone with the fragment can retrieve the record. Withdrawing pilot feedback does not withdraw links. Google Form delivery stores the link and address together. Match wording and artwork use the current site version.

Run node tests/leaning.mjs for the experimental confidence sensitivity check. The 214 tentative synthetic respondents have no real mixed confidence labels. Alternating cues on fixed paths are a stress test only. Neither experimental weighting option is enabled in selected.json.

## Personal sky

Each star uses its final score before filtering the shortlist. The 32 brightness levels are logarithmic with 16 representing a net multiplier of 1. Zero is level 0. Score changes by a factor of two move about two levels, with clipping at the ends. A personal pick changes the gold marker and the list order only. The PNG includes the full brightness pattern, even when sharing through a link would omit it.

By default /api/share stores only the shortlist and favorite. If the participant explicitly checks the full sky option, the existing skies.ids JSON field stores {ids, glow} instead of a bare array. The glow string is a 107-character base32 pattern sorted by stable worldview ID. Treat this as private belief information. It contains no individual answers. Earlier links without a pattern cannot be rescored. Changing the set of IDs requires versioning the pattern format. The optional pilot submission stays independent of this flow.
