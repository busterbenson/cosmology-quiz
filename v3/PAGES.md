# Cloudflare Workers Static Assets

The cosmology-quiz Worker uses Git integration with busterbenson/cosmology-quiz. Its production branch is v3-foundation, with previews disabled. The build root is v3. The build command is `node build-pages.mjs && node tests/site.mjs` and the deploy command is `npx wrangler@latest deploy`. Wrangler serves only dist according to wrangler.jsonc. No server-side handler or secret is needed by the quiz. The original Nuxt app is separate.

From the repository root run:

```sh
node v3/build-pages.mjs
node v3/tests/site.mjs
python -m http.server 8113 --directory v3/dist --bind 127.0.0.1
```

Optional separate terminal with Python Playwright and Chromium installed: `python v3/tests/pages.py`. Check back, reset, multi-selection, unsure, skips and a ten-turn completion on mobile and desktop after deployment. Confirm no answers leave the tab. Verify the workers.dev URL before retiring Vercel previews. Leave earlier versions and existing domains intact.
