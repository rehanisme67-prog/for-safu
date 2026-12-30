# for-safu

A New Year countdown page. It counts down to midnight on 1 January 2027 in the visitor's own time zone. At midnight an envelope appears, and a tap opens it on a letter, followed by a short film of photos and clips with Urdu couplets, a picture gallery, and the couplets on their own.

## Files

- `index.html`: the page
- `css/site.css`: the look
- `js/app.js`: the countdown, the envelope, the film player and the music
- `js/memories.js`: the names, the letter, the song choices and the film order
- `js/poems.js`: the Urdu couplets, with transliteration and translation
- `media/`: the photos and clips
- `fonts/`: the typefaces

## Not in this repository

- `audio/`: the two songs. They are commercial recordings, so `.gitignore` keeps them out of this public repository. Without them the page runs silently and hides its music button.

## Preview

Serve the folder with any static file server and open it in a browser, for example:

```bash
python3 -m http.server 8000
```

Tap the moon five times quickly to preview what opens at midnight.
