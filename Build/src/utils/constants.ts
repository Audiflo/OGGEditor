import type { OggTags } from "../types/index.d";

export const DEFAULT_TAGS: OggTags = {
  title: "",
  artist: "",
  album: "",
  albumArtist: "",
  trackNumber: "",
  trackTotal: "",
  discNumber: "",
  discTotal: "",
  date: "",
  genre: "",
  comment: "",
  composer: "",
  performer: "",
  lyricist: "",
  copyright: "",
  license: "",
  organization: "",
  label: "",
  isrc: "",
  encoder: "",
  language: "",
  bpm: "",
  key: "",
  mood: "",
  replayGainTrackGain: "",
  replayGainTrackPeak: "",
  replayGainAlbumGain: "",
  replayGainAlbumPeak: "",
};

export const ACCEPTED_EXTENSIONS = [".ogg", ".oga", ".opus", ".flac", ".spx"];

export const MANAGED_COMMENT_KEYS = new Set([
  "TITLE",
  "ARTIST",
  "ALBUM",
  "ALBUMARTIST",
  "ALBUM ARTIST",
  "DATE",
  "YEAR",
  "GENRE",
  "TRACKNUMBER",
  "TRACKTOTAL",
  "TOTALTRACKS",
  "DISCNUMBER",
  "DISCTOTAL",
  "TOTALDISCS",
  "COMMENT",
  "COMPOSER",
  "LYRICIST",
  "PERFORMER",
  "COPYRIGHT",
  "LICENSE",
  "LABEL",
  "PUBLISHER",
  "ORGANIZATION",
  "ISRC",
  "ENCODED_BY",
  "ENCODER",
  "LANGUAGE",
  "BPM",
  "KEY",
  "MOOD",
  "LYRICS",
  "LYRICS_LRC",
  "UNSYNCEDLYRICS",
  "REPLAYGAIN_TRACK_GAIN",
  "REPLAYGAIN_TRACK_PEAK",
  "REPLAYGAIN_ALBUM_GAIN",
  "REPLAYGAIN_ALBUM_PEAK",
  "METADATA_BLOCK_PICTURE",
  "COVERART",
  "COVERARTMIME",
]);

export function isManagedCommentKey(key: string): boolean {
  const upper = key.toUpperCase();
  return (
    MANAGED_COMMENT_KEYS.has(upper) ||
    /^LYRICS_(LANGUAGE|DESCRIPTOR)_\d{3}$/.test(upper)
  );
}

export function sanitizeFileName(value: string): string {
  return value
    .replace(/[<>:"/\\|?*\u0000-\u001f]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function getFileExtension(name: string): string {
  const i = name.lastIndexOf(".");
  return i >= 0 ? name.slice(i).toLowerCase() : "";
}

export function isSupportedOggFile(file: File): boolean {
  const ext = getFileExtension(file.name);
  if (ACCEPTED_EXTENSIONS.includes(ext)) return true;
  const t = (file.type || "").toLowerCase();
  return (
    t.includes("ogg") ||
    t.includes("opus") ||
    t.includes("flac") ||
    t.includes("speex")
  );
}

export function mimeForExtension(ext: string): string {
  switch (ext) {
    case ".opus":
      return "audio/opus";
    case ".flac":
      return "audio/flac";
    case ".spx":
      return "audio/speex";
    case ".oga":
    case ".ogg":
    default:
      return "audio/ogg";
  }
}
