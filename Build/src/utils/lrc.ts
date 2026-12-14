import type { OggLyricsEntry, OggLyricLine } from "../types/index.d";

export function parseLrc(text: string): OggLyricsEntry | null {
  const lines: OggLyricLine[] = [];
  const untimed: string[] = [];

  for (const line of text.replace(/\r/g, "").split("\n")) {
    const match = line.match(/\[(\d{1,3}):(\d{2})[:.](\d{2,3})\](.*)/);
    if (!match) {
      if (line.trim()) untimed.push(line.trim());
      continue;
    }
    const minutes = Number(match[1]);
    const seconds = Number(match[2]);
    const fraction = match[3];
    const millis =
      fraction.length === 3
        ? Number(fraction)
        : Number(fraction) * 10;
    lines.push({
      text: match[4].trim(),
      timestamp: minutes * 60_000 + seconds * 1000 + millis,
    });
  }

  lines.sort((a, b) => (a.timestamp ?? 0) - (b.timestamp ?? 0));
  const plain = lines.map((line) => line.text).join("\n");
  if (!lines.length && !untimed.length) return null;

  return {
    text: lines.length ? plain : untimed.join("\n"),
    syncText: lines.length ? lines : undefined,
    timeStampFormat: lines.length ? 2 : undefined,
  };
}

export function lyricsToText(entry: OggLyricsEntry): string {
  if (entry.syncText?.length) {
    return entry.syncText
      .map((line) => {
        const timestamp = line.timestamp ?? 0;
        const minutes = Math.floor(timestamp / 60_000)
          .toString()
          .padStart(2, "0");
        const seconds = Math.floor((timestamp % 60_000) / 1000)
          .toString()
          .padStart(2, "0");
        const millis = (timestamp % 1000).toString().padStart(3, "0");
        return `[${minutes}:${seconds}.${millis}]${line.text}`;
      })
      .join("\n");
  }
  return entry.text ?? "";
}

export function isTimedLyrics(entry: OggLyricsEntry): boolean {
  return Boolean(entry.syncText?.length && entry.timeStampFormat === 2);
}
