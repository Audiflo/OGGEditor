export function useLRCParser() {
  const parseLRCFormat = (lrcContent: string): [string, number][] => {
    const lines = lrcContent.split("\n");
    const entries: [string, number][] = [];

    lines.forEach((line) => {
      const match = line.match(/\[(\d{2}):(\d{2})[:.](\d{2,3})\](.*)/);
      if (match) {
        const minutes = parseInt(match[1], 10);
        const seconds = parseInt(match[2], 10);
        const frac = match[3];
        const ms =
          frac.length === 3
            ? parseInt(frac, 10)
            : parseInt(frac, 10) * 10;
        const timestamp = minutes * 60 * 1000 + seconds * 1000 + ms;
        const text = match[4].trim();
        entries.push([text, timestamp]);
      }
    });

    entries.sort((a, b) => a[1] - b[1]);
    return entries;
  };

  return { parseLRCFormat };
}
