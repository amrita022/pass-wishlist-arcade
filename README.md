# Wishlist Arcade

a tiny pixel-art wishlist site made for my friends so birthdays stop being a guessing game.

## Features

- **wishlists**: drop the stuff you want so your besties stop guessing
- **pixel avatars**: build your little 8-bit self. hair, outfits, traits, the works. identity crisis? just change it again
- **birthday mode**: live countdowns, banners, and your avatar gets a **party hat** 🥳 (yes, it plays happy birthday. in chiptune.)
- **8-bit sound effects**: made with the Web Audio API, no audio files. Can be muted.
- **mini arcade**: 6 tiny pixel games (one stars your own avatars!) for when you're bored of wishing. hit the tiles in the Mini Arcade strip or the **▶ PLAY** button:

## Run it

```bash
npm install
npm start
```

Open http://localhost:3000. To use MongoDB, set `MONGODB_URI` in `.env`.

Link previews (the card with the logo when you share the link on WhatsApp etc.) work automatically once the site is online. If the preview image doesn't show up, set `SITE_URL` to your site's address, e.g. `SITE_URL=https://your-site.com`.
