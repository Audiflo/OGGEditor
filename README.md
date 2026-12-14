# OGGEditor

A browser-based editor for Vorbis comments embedded in Ogg-family audio files: Ogg Vorbis, Ogg Opus (`.opus`), Ogg FLAC (`.flac`), Speex (`.spx`), and `.oga`.

All tag reading/writing happens locally in your browser. The source file is never modified; a newly tagged copy is downloaded.

## What it does

- Reads and writes standard Vorbis comments: title, artist, album, album artist, date, genre, track/disc numbers, composer, performer, lyricist, label, ISRC, copyright, license, language, encoder, BPM, mood, comments, and lyrics
- Edits ReplayGain track/album gain and peak fields
- Embeds multiple pictures as `METADATA_BLOCK_PICTURE` comments, including APNG/aWebP with an automatically generated still-frame fallback
- Imports unlimited lyric entries from LRC files with synced timestamps, language, and descriptor metadata
- Preserves and edits any unrecognized Vorbis comment key/value pairs
- Shows stream information for the loaded file
- Downloads edited files as sanitized `Artist - Title.ext` when both tags are present

## Run locally

```sh
cd Build
npm install
npm run dev
```

Then open <http://localhost:5173>.

## Build for deployment

```sh
npm run build
```

Output is written to `Build/dist`.

## Single-file build

```sh
npm run build:single
```

## License

MIT
