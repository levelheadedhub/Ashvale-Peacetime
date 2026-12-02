# Ashvale: Peacetime

The next Ashvale game: SimCity meets Minecraft meets medieval times. A medieval city-builder that picks up where Ashvale Wars leaves off.

## Where this came from

This is the full peacetime that was built inside Ashvale Wars, saved whole when Wars went back to a short peace preview (Wars 6.77, the `peacetime-full` branch, Nov 30 2026). It still contains the war game around it: the war is how a peace currently starts.

## Layout

- `public/` — the game (static site). `sim.js` holds the rules and state with no drawing; `index.html` is everything you see and touch.
- `server/` — the multiplayer and leaderboard server from Wars (not set up for this game yet).
- `tools/` — headless balance tests (`peace.js`, `golden.js`, `bal.js`). See `tools/README.md`.

## First things to do

- Start straight in peace (no war to win first) and remove what the city-builder doesn't need.
- Point the leaderboard, multiplayer and analytics away from Ashvale Wars' services, or switch them off, before anyone but the owner plays.
- New name, logo and What's New list.

Hosting (Render): static site, publish directory `public`, no build command.
