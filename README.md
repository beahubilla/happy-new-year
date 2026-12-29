# Lantern Town

A pixel New Year town: build a character, walk around, chat and hang wishes.

## Run locally
ES modules need a server: `python3 -m http.server 8000`, then open http://localhost:8000.
Without Firebase, open two tabs to test (local mode).

## Go online (needed for visitors to see each other)
1. Create a project at console.firebase.google.com and add a Web app.
2. Authentication > Sign-in method: enable **Anonymous**.
3. Create a **Realtime Database**, then paste `database.rules.json` into its Rules tab and publish.
4. Paste your web config (including `databaseURL`) into `js/config.js`.
5. Authentication > Settings > Authorized domains: add `<username>.github.io`.

The Firebase web config is meant to be public; the database rules are what protect your data.

## Deploy to GitHub Pages
Push these files to the repo root, then Settings > Pages > Deploy from a branch > `main` / `/ (root)`.

## Before sharing widely
There is no moderation or rate limiting. Consider Firebase App Check, a word filter,
and deleting unwanted wishes from the Firebase console.
