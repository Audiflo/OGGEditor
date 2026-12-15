import { useState } from "react";
import type { TagPatch } from "music-metadata";
import type {
  OggCustomComment,
  OggLyricsEntry,
  OggMetadata,
  OggPicture,
  ProcessResult,
} from "../types/index.d";
import {
  getFileExtension,
  mimeForExtension,
  sanitizeFileName,
} from "../utils/constants";
import { lyricsToText } from "../utils/lrc";

function integerOrUndefined(value?: string): number | undefined {
  if (!value || !/^\d+$/.test(value.trim())) return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function patchValue(value?: string): string | null | undefined {
  if (value === undefined) return undefined;
  const trimmed = value.trim();
  return trimmed ? trimmed : null;
}

function buildSyncText(entry: OggLyricsEntry) {
  return entry.syncText
    ?.filter((line) => line.text.trim())
    .map((line) => ({
      text: line.text.replace(/[\r\n]+/g, " ").trim(),
      timestamp: Math.max(0, Math.round(line.timestamp ?? 0)),
    }));
}

function groupCustomComments(
  comments: OggCustomComment[],
): Record<string, string[]> {
  const result: Record<string, string[]> = {};
  for (const { key, value } of comments) {
    const trimmedKey = key.trim();
    const trimmedValue = value.trim();
    if (!trimmedKey || !trimmedValue) continue;
    const existing = result[trimmedKey];
    if (existing) existing.push(trimmedValue);
    else result[trimmedKey] = [trimmedValue];
  }
  return result;
}

function buildLyricsPatch(lyrics: OggLyricsEntry[]) {
  return lyrics
    .map((entry) => {
      const syncText = buildSyncText(entry);
      const text =
        entry.text?.trim() ||
        (syncText?.length ? syncText.map((line) => line.text).join("\n") : "");
      if (!text && !syncText?.length) return null;
      return {
        text,
        language: entry.language?.trim() || undefined,
        descriptor: entry.descriptor?.trim() || undefined,
      };
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);
}

function buildPictures(pictures: OggPicture[]) {
  return pictures.map((picture) => ({
    data: picture.data,
    format: picture.format,
    description: picture.description,
    name: picture.name,
    type: picture.type,
  }));
}

export function buildPatch(metadata: OggMetadata): TagPatch {
  const { tags, pictures, lyrics, custom } = metadata;
  const native: Record<string, string | string[] | null> =
    groupCustomComments(custom);

  const setNative = (key: string, value?: string) => {
    const next = patchValue(value);
    if (next !== undefined) native[key] = next;
  };

  setNative("ALBUMARTIST", tags.albumArtist);
  setNative("PERFORMER", tags.performer);
  setNative("LYRICIST", tags.lyricist);
  setNative("LABEL", tags.label);
  setNative("ISRC", tags.isrc);
  setNative("LICENSE", tags.license);
  setNative("ORGANIZATION", tags.organization);
  setNative("KEY", tags.key);
  setNative("MOOD", tags.mood);
  setNative("ENCODER", tags.encoder);
  setNative("COMMENT", tags.comment);
  setNative("REPLAYGAIN_TRACK_GAIN", tags.replayGainTrackGain);
  setNative("REPLAYGAIN_TRACK_PEAK", tags.replayGainTrackPeak);
  setNative("REPLAYGAIN_ALBUM_GAIN", tags.replayGainAlbumGain);
  setNative("REPLAYGAIN_ALBUM_PEAK", tags.replayGainAlbumPeak);

  lyrics.forEach((entry, index) => {
    const suffix = String(index + 1).padStart(3, "0");
    setNative(`LYRICS_LANGUAGE_${suffix}`, entry.language);
    setNative(`LYRICS_DESCRIPTOR_${suffix}`, entry.descriptor);
  });
  const lrcLyrics = lyrics.flatMap((entry) => {
    const syncText = buildSyncText(entry);
    return syncText?.length ? [lyricsToText({ ...entry, syncText })] : [];
  });
  native.LYRICS_LRC = lrcLyrics.length ? lrcLyrics : null;

  const plainLyrics = lyrics
    .map((entry) => {
      const syncText = buildSyncText(entry);
      return (
        entry.text?.trim() ||
        (syncText?.length ? syncText.map((line) => line.text).join("\n") : "")
      ).trim();
    })
    .filter(Boolean);
  native.UNSYNCEDLYRICS = plainLyrics.length ? plainLyrics.join("\n\n") : null;

  return {
    title: patchValue(tags.title),
    artist: patchValue(tags.artist),
    album: patchValue(tags.album),
    date: patchValue(tags.date),
    genres: patchValue(tags.genre),
    composers: patchValue(tags.composer),
    copyright: patchValue(tags.copyright),
    language: patchValue(tags.language),
    bpm: integerOrUndefined(tags.bpm) ?? null,
    trackNumber: integerOrUndefined(tags.trackNumber) ?? null,
    trackTotal: integerOrUndefined(tags.trackTotal) ?? null,
    discNumber: integerOrUndefined(tags.discNumber) ?? null,
    discTotal: integerOrUndefined(tags.discTotal) ?? null,
    lyricists: undefined,
    picture: pictures.length ? buildPictures(pictures) : null,
    lyrics: buildLyricsPatch(lyrics),
    native,
  };
}

export function useOGGProcessor() {
  const [isProcessing, setIsProcessing] = useState(false);

  const updateFile = async (
    originalBytes: Uint8Array,
    metadata: OggMetadata,
    fileName: string,
  ): Promise<ProcessResult & { bytes?: Uint8Array; outputName?: string }> => {
    setIsProcessing(true);
    try {
      const { updateBuffer } = await import("music-metadata");
      const patch = buildPatch(metadata);
      const updated = await updateBuffer(originalBytes, patch);

      const ext = getFileExtension(fileName) || ".ogg";
      const base = fileName.replace(/\.[^/.]+$/, "");
      const artist = sanitizeFileName(metadata.tags.artist?.trim() ?? "");
      const title = sanitizeFileName(metadata.tags.title?.trim() ?? "");
      const outputName =
        artist && title
          ? `${artist} - ${title}${ext}`
          : title
            ? `${title}${ext}`
            : `${base}_tagged${ext}`;

      return {
        success: true,
        message: `File processed and downloaded successfully as ${outputName}`,
        bytes: updated,
        outputName,
      };
    } catch (err) {
      console.error("Error processing OGG file:", err);
      return {
        success: false,
        message: `Failed to process file: ${err instanceof Error ? err.message : "Unknown error"}`,
      };
    } finally {
      setIsProcessing(false);
    }
  };

  const downloadFile = (bytes: Uint8Array, fileName: string) => {
    const mime = mimeForExtension(getFileExtension(fileName));
    const blob = new Blob([bytes as unknown as BlobPart], { type: mime });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return { isProcessing, updateFile, downloadFile };
}
