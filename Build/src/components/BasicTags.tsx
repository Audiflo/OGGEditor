interface BasicTagsSectionProps {
  tags: import("../types/index.d").OggTags;
  onTagChange: (field: keyof import("../types/index.d").OggTags, value: string) => void;
}

interface TagField {
  key: keyof import("../types/index.d").OggTags;
  label: string;
  placeholder: string;
  type?: "text" | "date" | "number";
  colSpan?: "full";
}

const ESSENTIALS: TagField[] = [
  { key: "title", label: "Title", placeholder: "Song title" },
  { key: "artist", label: "Artist", placeholder: "Primary artist" },
  { key: "album", label: "Album", placeholder: "Album name" },
  { key: "albumArtist", label: "Album Artist", placeholder: "Various Artists" },
  { key: "date", label: "Date", placeholder: "YYYY or YYYY-MM-DD" },
  { key: "genre", label: "Genre", placeholder: "Electronic" },
];

const RELEASE: TagField[] = [
  { key: "trackNumber", label: "Track Number", placeholder: "04" },
  { key: "trackTotal", label: "Total Tracks", placeholder: "12" },
  { key: "discNumber", label: "Disc Number", placeholder: "1" },
  { key: "discTotal", label: "Total Discs", placeholder: "2" },
  { key: "bpm", label: "BPM", placeholder: "118" },
  { key: "isrc", label: "ISRC", placeholder: "US-ABC-24-00001" },
];

const CREDITS: TagField[] = [
  { key: "composer", label: "Composer", placeholder: "Composer name" },
  { key: "performer", label: "Performer", placeholder: "Performer name" },
  { key: "lyricist", label: "Lyricist", placeholder: "Lyric writer" },
  { key: "label", label: "Label / Publisher", placeholder: "Record label" },
  { key: "organization", label: "Organization", placeholder: "Ensemble / org" },
  { key: "copyright", label: "Copyright", placeholder: "© info" },
  { key: "license", label: "License", placeholder: "CC BY 4.0" },
  { key: "language", label: "Language", placeholder: "eng" },
  { key: "encoder", label: "Encoder", placeholder: "Encoder software" },
  { key: "mood", label: "Mood", placeholder: "Euphoric night drive" },
];

const EXTRA: TagField[] = [
  {
    key: "comment",
    label: "Comment",
    placeholder: "General comment or note",
    colSpan: "full",
  },
];

export function BasicTagsSection({ tags, onTagChange }: BasicTagsSectionProps) {
  const populatedFields = Object.values(tags).filter(
    (value) => typeof value === "string" && value.trim().length > 0,
  ).length;
  const totalFields =
    ESSENTIALS.length + RELEASE.length + CREDITS.length + EXTRA.length;

  const renderInput = ({
    key,
    label,
    placeholder,
    type,
    colSpan,
  }: TagField) => {
    const value = tags[key];
    const stringValue = typeof value === "string" ? value : "";
    return (
      <div
        key={key}
        className={`space-y-2 ${colSpan === "full" ? "md:col-span-2" : ""}`}
      >
        <label
          htmlFor={key}
          className="text-sm font-semibold tracking-wide text-foreground/80"
        >
          {label}
        </label>
        <input
          id={key}
          value={stringValue}
          onChange={(e) => onTagChange(key, e.target.value)}
          placeholder={placeholder}
          type={type ?? "text"}
          className="w-full border border-input/80 bg-background/50 focus:bg-background rounded-md px-3 py-2 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
        />
      </div>
    );
  };

  return (
    <section className="glass-panel p-6 mb-6">
      <div className="flex items-center justify-between flex-wrap gap-3 mb-6">
        <div>
          <p className="micro-label">Metadata</p>
          <h2 className="text-xl font-semibold mt-1">Vorbis Comments</h2>
        </div>
        <div className="text-sm bg-primary/10 border border-primary/30 rounded-full px-4 py-1 font-medium text-primary-foreground/80">
          {populatedFields} / {totalFields} fields filled
        </div>
      </div>

      <div className="space-y-8">
        <div className="space-y-4">
          <h3 className="text-sm font-semibold tracking-wide text-foreground/70">
            Essentials
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {ESSENTIALS.map(renderInput)}
          </div>
        </div>
        <div className="space-y-4">
          <h3 className="text-sm font-semibold tracking-wide text-foreground/70">
            Release Details
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {RELEASE.map(renderInput)}
          </div>
        </div>
        <div className="space-y-4">
          <h3 className="text-sm font-semibold tracking-wide text-foreground/70">
            Credits &amp; Rights
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {CREDITS.map(renderInput)}
          </div>
        </div>
        <div className="space-y-4">
          <h3 className="text-sm font-semibold tracking-wide text-foreground/70">
            Notes
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {EXTRA.map(renderInput)}
          </div>
        </div>
      </div>
    </section>
  );
}
