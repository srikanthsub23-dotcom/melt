# Melt

A concept site for a made-up dessert shop. Everything on the menu has a melt time.

```
npm install
npm run dev       # work on it
npm run build     # finished site in dist/
npm run preview   # look at the finished site
```

## Change the shop

Everything a new client would change is in `src/shop.config.ts`: name, colours, builder options, menu, prices, hours, address, ordering link. Three things sit outside it:

- **The hero word.** Change `heroWide` and `heroTall`, then run `npm run letters`.
- **Pictures.** Drop a file with the same name into `media/replace/`. See `IMAGE_PROMPTS.md`.
- **Share image, touch icon and 404 page.** Run `npm run extras` after changing name or colours. Needs Playwright with Chromium.

Set `url` in the config to the real address before you publish, or the share image won't show in link previews.

## Put it on Vercel

Import the repository and accept the defaults. `vercel.json` has the settings.

## What's where

| | |
|---|---|
| `RESEARCH.md`, `PLAN.md`, `bar.md` | What I looked at, what I planned, what I judged it against |
| `CREDITS.md` | Every source and licence |
| `tools/` | How the pictures, film and letters were made |
