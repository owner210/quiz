# Pocketdeck

A small, dependency-free flashcard app. Create sets, then study them four ways. Everything runs in the browser and saves to `localStorage`, so there is no backend, build step, or account.

## Features
- Create, edit, search, and delete sets
- Bulk import cards by pasting `term, definition` lines (comma or tab separated)
- Export any set as JSON or CSV
- Study modes: **Flashcards** (flip, shuffle, keyboard shortcuts), **Learn** (multiple choice that repeats missed cards), **Write** (type the answer), **Match** (timed tile game)
- Light and dark themes, keyboard accessible, reduced-motion friendly

## Run it
Open `index.html` in a browser, or serve the folder:

```
python3 -m http.server 8000
```

## Deploy on GitHub Pages
Push the repo, then go to **Settings → Pages**, choose the `main` branch and `/ (root)`.

## Ideas for next steps
Starred cards, spaced repetition, image cards, a timed test mode, accounts and sync.

## License
MIT
