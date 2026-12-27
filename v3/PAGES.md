# Cloudflare Pages

Use a separate Pages project for V3. Connect busterbenson/cosmology-quiz through Git integration. Set production branch to v3-foundation, root directory to v3, build command to `node build-pages.mjs`, output directory to dist, framework preset None, and NODE_VERSION to 22. Restrict previews to intended branches. This skips the root Nuxt application. Start with the supplied pages.dev address. Attach a custom domain in Pages after ownership and DNS are confirmed.

From the repository root run:

```sh
node v3/build-pages.mjs
node v3/tests/site.mjs
python -m http.server 8113 --directory v3/dist --bind 127.0.0.1
```

Optional separate terminal with Python Playwright and Chromium installed: `python v3/tests/pages.py`. Check back, reset, multi-selection, unsure, skips and a ten-turn completion on mobile and desktop after deployment. Confirm no answers leave the tab. Verify the Pages URL before retiring Vercel previews. Leave earlier versions and existing domains intact.
