import { useCallback, useState } from "react";
import type { IAudioMetadata, ILyricsTag } from "music-metadata";
import type {
  LoadResult,
  OggContainer,
  OggCustomComment,
  OggLyricsEntry,
  OggPicture,
  OggTags,
  PictureType,
} from "../types/index.d";
import {
  DEFAULT_TAGS,
  getFileExtension,
  isManagedCommentKey,
} from "../utils/constants";
import { parseLrc } from "../utils/lrc";

interface NativeTag {
  id?: string;
  value?: unknown;
}

type NativeTagGroups = Record<string, NativeTag[]>;

export function useOGGLoader() {
  const [isLoading, setIsLoading] = useState(false);

  const loadMetadata = useCallback(async (file: File): Promise<LoadResult> => {
    setIsLoading(true);
    try {
      const { parseBlob } = await import("music-metadata");
      const metadata = await parseBlob(file);
      return normalizeMetadata(metadata, file);
    } finally {
      setIsLoading(false);
    }
  }, []);

  return { isLoading, loadMetadata };
}

function firstString(value: unknown): string | undefined {
  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed ? trimmed : undefined;
  }
  if (typeof value === "number" || typeof value === "bigint") {
    return String(value);
  }
  if (Array.isArray(value)) {
    for (const item of value) {
      const found = firstString(item);
      if (found) return found;
    }
  }
  return undefined;
}

function nativeGroups(metadata: IAudioMetadata): NativeTagGroups {
  return (metadata.native ?? {}) as NativeTagGroups;
}

function allNativeTags(groups: NativeTagGroups): NativeTag[] {
  return Object.values(groups).flat();
}

function findNative(
  groups: NativeTagGroups,
  keys: string[],
): string | undefined {
  const wanted = new Set(keys.map((key) => key.toUpperCase()));
  for (const tag of allNativeTags(groups)) {
    if (!tag.id || !wanted.has(tag.id.toUpperCase())) continue;
    const value = firstString(tag.value);
    if (value) return value;
  }
  return undefined;
}

function collectNativeValues(
  groups: NativeTagGroups,
  keys: string[],
): string[] {
  const wanted = new Set(keys.map((key) => key.toUpperCase()));
  const values: string[] = [];
  for (const tag of allNativeTags(groups)) {
    if (!tag.id || !wanted.has(tag.id.toUpperCase())) continue;
    if (Array.isArray(tag.value)) {
      for (const item of tag.value) {
        const value = firstString(item);
        if (value) values.push(value);
      }
    } else {
      const value = firstString(tag.value);
      if (value) values.push(value);
    }
  }
  return values;
}

function normalizeMetadata(metadata: IAudioMetadata, file: File): LoadResult {
  const tags: OggTags = { ...DEFAULT_TAGS };
  const common = metadata.common ?? ({} as IAudioMetadata["common"]);
  const native = nativeGroups(metadata);
  const formatName = (metadata.format.codec ?? "").toLowerCase();
  const ext = getFileExtension(file.name);

  let container: OggContainer = "ogg";
  if (ext === ".opus" || formatName.includes("opus")) container = "opus";
  else if (ext === ".flac" || formatName.includes("flac")) container = "flac";

  const set = (key: keyof OggTags, value: unknown) => {
    const text = firstString(value);
    if (text) tags[key] = text;
  };

  set("title", common.title);
  set("artist", common.artist ?? common.artists?.[0]);
  set("album", common.album);
  set("albumArtist", common.albumArtist ?? common.albumArtists?.[0]);
  set("genre", common.genres?.[0]);
  set("composer", common.composers?.[0]);
  set("lyricist", common.lyricists?.[0]);
  set("comment", common.comments?.[0]?.text);
  set("date", common.date ?? common.year);
  set("trackNumber", common.trackNumber);
  set("trackTotal", common.trackTotal);
  set("discNumber", common.discNumber);
  set("discTotal", common.discTotal);
  set("copyright", common.copyright);
  set("language", common.language);
  set("bpm", common.bpm);
  set("mood", common.mood);
  set("replayGainTrackGain", common.replayGainTrackGain?.dB ?? undefined);
  set("replayGainTrackPeak", common.replayGainTrackPeak?.ratio ?? undefined);
  set("replayGainAlbumGain", common.replayGainAlbumGain?.dB ?? undefined);
  set("replayGainAlbumPeak", common.replayGainAlbumPeak?.ratio ?? undefined);

  const pick = (...keys: string[]) => findNative(native, keys);
  set("performer", pick("PERFORMER"));
  set("label", pick("LABEL", "PUBLISHER"));
  set("isrc", pick("ISRC"));
  set("license", pick("LICENSE"));
  set("organization", pick("ORGANIZATION", "ENSEMBLE"));
  set("encoder", pick("ENCODER", "ENCODED_BY"));
  set("key", pick("KEY"));
  set("replayGainTrackGain", pick("REPLAYGAIN_TRACK_GAIN"));
  set("replayGainTrackPeak", pick("REPLAYGAIN_TRACK_PEAK"));
  set("replayGainAlbumGain", pick("REPLAYGAIN_ALBUM_GAIN"));
  set("replayGainAlbumPeak", pick("REPLAYGAIN_ALBUM_PEAK"));

  const pictures: OggPicture[] = (common.picture ?? []).map((picture) => ({
    data: new Uint8Array(picture.data),
    format: picture.format || "image/jpeg",
    description: picture.description ?? "",
    name: picture.name,
    type: (picture.type as PictureType | undefined) ?? "Cover (front)",
  }));

  const lyrics: OggLyricsEntry[] = [];
  const commonLyrics = (common.lyrics ?? []) as ILyricsTag[];
  const lrcValues = collectNativeValues(native, ["LYRICS_LRC"])
    .map(parseLrc)
    .filter((entry): entry is OggLyricsEntry => entry !== null);
  const normalizedCommonLyrics = commonLyrics.map((lyric) => {
    const syncText = lyric.syncText
      ?.filter((line) => line.text)
      .map((line) => ({ text: line.text, timestamp: line.timestamp ?? 0 }));
    return {
      text: lyric.text,
      syncText: syncText?.length ? syncText : undefined,
      language: lyric.language,
      descriptor: lyric.descriptor,
      timeStampFormat: lyric.timeStampFormat ?? (syncText?.length ? 2 : undefined),
    };
  });
  if (lrcValues.length) {
    const matched = new Set<number>();
    for (const lyric of normalizedCommonLyrics) {
      const match = lrcValues.findIndex(
        (timed, index) =>
          !matched.has(index) && timed.text?.trim() === lyric.text?.trim(),
      );
      if (match < 0) {
        lyrics.push(lyric);
        continue;
      }
      matched.add(match);
      const timed = lrcValues[match];
      lyrics.push({
        ...lyric,
        ...timed,
        text: lyric.text?.trim() || timed.text,
        language: lyric.language ?? timed.language,
        descriptor: lyric.descriptor ?? timed.descriptor,
      });
    }
    lrcValues.forEach((lyric, index) => {
      if (!matched.has(index)) lyrics.push(lyric);
    });
  } else if (commonLyrics.length) {
    lyrics.push(...normalizedCommonLyrics);
  } else {
    for (const value of collectNativeValues(native, [
      "LYRICS",
      "UNSYNCEDLYRICS",
    ])) {
      const parsed = parseLrc(value);
      lyrics.push(parsed ?? { text: value });
    }
  }

  lyrics.forEach((entry, index) => {
    const suffix = String(index + 1).padStart(3, "0");
    entry.language =
      entry.language ?? findNative(native, [`LYRICS_LANGUAGE_${suffix}`]);
    entry.descriptor =
      entry.descriptor ?? findNative(native, [`LYRICS_DESCRIPTOR_${suffix}`]);
  });

  const custom: OggCustomComment[] = [];
  for (const tag of allNativeTags(native)) {
    if (!tag.id || isManagedCommentKey(tag.id)) continue;
    if (Array.isArray(tag.value)) {
      for (const item of tag.value) {
        const value = firstString(item);
        if (value) custom.push({ key: tag.id, value });
      }
    } else {
      const value = firstString(tag.value);
      if (value) custom.push({ key: tag.id, value });
    }
  }

  return {
    tags,
    pictures,
    lyrics,
    custom,
    info: {
      container,
      codec: metadata.format.codec,
      sampleRate: metadata.format.sampleRate,
      numberOfChannels: metadata.format.numberOfChannels,
      bitrate: metadata.format.bitrate,
      duration: metadata.format.duration,
      tagCount: allNativeTags(native).length,
    },
  };
}
