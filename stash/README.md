# STASHED

Christmas team hide and seek in a walk-inside 3D house. Live at https://stash.thanksmaxxing.xyz

- `worker.js`: Cloudflare Worker + Durable Object rooms (WebSockets), Google sign-in check
- `public/`: the game (three.js rooms, UI, items)
- `test/`: fake-player game tests (`node test/sim.mjs <url> 6`)

Deploy from this folder: `npx wrangler deploy` (custom domain stash.thanksmaxxing.xyz).
Music: "Good Vibe Background Music" (CC0).
