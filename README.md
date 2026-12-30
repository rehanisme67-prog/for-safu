# for-safu

A New Year countdown page. It counts down to midnight on 1 January 2027 in the visitor's own time zone. At midnight an envelope appears, and a tap opens it on a letter, followed by a short film of photos and clips with Urdu couplets, a picture gallery, and the couplets on their own.

## Files

- `index.html`: the page
- `css/site.css`: the look
- `js/app.js`: the countdown, the envelope, the film player and the music
- `js/memories.js`: the names, the letter, the song choices and the film order
- `js/poems.js`: the Urdu couplets, with transliteration and translation
- `media/`: the photos and clips
- `music/`: the two songs, scrambled (see below)
- `fonts/`: the typefaces
- `tools/lock-songs.js`: makes the scrambled songs

## The songs

The two songs are commercial recordings, so the plain files (`audio/`) are kept out of this public repository by `.gitignore`. What is here, in `music/`, is each song encrypted with AES-GCM. The key is not in the repository. It travels in the link, after the `#`, and the page remembers it on the device that opened that link.

- Opened from a link with the key, the page plays the songs.
- Opened without it, the page runs silently and hides its music button.

To change a song, put the plain files in `audio/` and run:

```bash
node tools/lock-songs.js
```

It prints a new key. The old link then stops playing music, so send the new one.

## Preview

Serve the folder with any static file server and open it in a browser, for example:

```bash
python3 -m http.server 8000
```

Tap the moon five times quickly to preview what opens at midnight.
