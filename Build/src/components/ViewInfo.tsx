import { Info } from "lucide-react";
import type { OggFileInfo } from "../types/index.d";

export function ViewInfo({ info }: { info: OggFileInfo | null }) {
  if (!info) return null;

  const rows = [
    ["Container", info.container.toUpperCase()],
    ["Codec", info.codec ?? "Unknown"],
    [
      "Sample Rate",
      info.sampleRate ? `${(info.sampleRate / 1000).toFixed(1)} kHz` : "—",
    ],
    ["Channels", info.numberOfChannels?.toString() ?? "—"],
    [
      "Bitrate",
      info.bitrate ? `${Math.round(info.bitrate / 1000)} kbps` : "—",
    ],
    [
      "Duration",
      info.duration ? `${info.duration.toFixed(1)} s` : "—",
    ],
    ["Tag entries", info.tagCount.toString()],
  ];

  return (
    <section className="glass-panel p-6 sm:p-8">
      <div className="mb-4">
        <p className="micro-label">File</p>
        <h2 className="text-lg font-semibold">Stream Information</h2>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {rows.map(([label, value]) => (
          <div
            key={label}
            className="rounded-lg border border-primary/20 bg-primary/5 p-3"
          >
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Info className="h-3 w-3" />
              {label}
            </div>
            <p className="mt-1 text-sm font-semibold break-all">{value}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
