interface ReplayGainSectionProps {
  tags: import("../types/index.d").OggTags;
  onTagChange: (field: keyof import("../types/index.d").OggTags, value: string) => void;
}

const FIELDS: { key: keyof import("../types/index.d").OggTags; label: string; placeholder: string }[] = [
  {
    key: "replayGainTrackGain",
    label: "Track Gain",
    placeholder: "-6.20 dB",
  },
  {
    key: "replayGainTrackPeak",
    label: "Track Peak",
    placeholder: "0.988",
  },
  {
    key: "replayGainAlbumGain",
    label: "Album Gain",
    placeholder: "-7.10 dB",
  },
  {
    key: "replayGainAlbumPeak",
    label: "Album Peak",
    placeholder: "0.995",
  },
];

export function ReplayGainSection({
  tags,
  onTagChange,
}: ReplayGainSectionProps) {
  return (
    <section className="glass-panel p-6 sm:p-8">
      <div className="mb-4">
        <p className="micro-label">Normalization</p>
        <h2 className="text-lg font-semibold">ReplayGain</h2>
        <p className="text-xs text-muted-foreground mt-1">
          Standard REPLAYGAIN_* Vorbis comment fields.
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {FIELDS.map(({ key, label, placeholder }) => (
          <div key={key} className="space-y-2">
            <label className="text-sm font-semibold tracking-wide text-foreground/80">
              {label}
            </label>
            <input
              value={tags[key] ?? ""}
              onChange={(e) => onTagChange(key, e.target.value)}
              placeholder={placeholder}
              className="w-full border border-input/80 bg-background/50 rounded-md px-3 py-2 text-sm"
            />
          </div>
        ))}
      </div>
    </section>
  );
}
