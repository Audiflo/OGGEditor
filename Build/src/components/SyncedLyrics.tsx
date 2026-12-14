import { useRef, useState } from "react";
import { FileText, Plus, Trash2, Upload, Clock } from "lucide-react";
import type { OggLyricsEntry } from "../types/index.d";
import { lyricsToText, parseLrc } from "../utils/lrc";

interface LyricsSectionProps {
  lyrics: OggLyricsEntry[];
  onLyricsChange: (lyrics: OggLyricsEntry[]) => void;
}

function emptyEntry(): OggLyricsEntry {
  return { text: "", syncText: [], timeStampFormat: 2 };
}

export function LyricsSection({
  lyrics,
  onLyricsChange,
}: LyricsSectionProps) {
  const [active, setActive] = useState(0);
  const [importText, setImportText] = useState("");
  const [showImport, setShowImport] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const current = lyrics[active] ?? emptyEntry();
  const lines = current.syncText ?? [];

  const update = (index: number, patch: Partial<OggLyricsEntry>) => {
    onLyricsChange(
      lyrics.map((entry, i) => (i === index ? { ...entry, ...patch } : entry)),
    );
  };

  const add = () => {
    onLyricsChange([...lyrics, emptyEntry()]);
    setActive(lyrics.length);
  };

  const remove = (index: number) => {
    onLyricsChange(lyrics.filter((_, i) => i !== index));
    setActive(Math.max(0, Math.min(index, lyrics.length - 2)));
  };

  const importLrc = (text: string) => {
    const parsed = parseLrc(text);
    if (!parsed) return;
    if (active >= lyrics.length) {
      onLyricsChange([...lyrics, parsed]);
      setActive(lyrics.length);
    } else {
      update(active, parsed);
    }
    setShowImport(false);
    setImportText("");
  };

  const updateLine = (index: number, text: string, timestamp: number) => {
    const next = [...lines];
    next[index] = { text, timestamp };
    update(active, { syncText: next, timeStampFormat: 2 });
  };

  return (
    <section className="glass-panel p-6 sm:p-8">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="micro-label">Lyrics</p>
          <h2 className="text-xl font-semibold">Multiple Lyrics &amp; LRC</h2>
          <p className="text-xs text-muted-foreground mt-1">
            Each entry is written as a separate LYRICS Vorbis comment.
          </p>
        </div>
        <span className="rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
          {lyrics.length} {lyrics.length === 1 ? "entry" : "entries"}
        </span>
      </div>

      <div className="flex flex-wrap gap-2 mb-3">
        <input
          ref={fileInputRef}
          type="file"
          accept=".lrc,text/plain"
          className="sr-only"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            setImportText(await file.text());
            setShowImport(true);
            e.target.value = "";
          }}
        />
        <button
          type="button"
          className="btn"
          data-variant="soft"
          data-tone="primary"
          data-size="sm"
          onClick={() => fileInputRef.current?.click()}
        >
          <FileText className="h-4 w-4 icon-accent" />
          Upload LRC
        </button>
        <button
          type="button"
          className="btn"
          data-variant="soft"
          data-tone="primary"
          data-size="sm"
          onClick={() => setShowImport((value) => !value)}
        >
          <Upload className="h-4 w-4 icon-accent" />
          Paste LRC
        </button>
        <button
          type="button"
          className="btn"
          data-variant="soft"
          data-tone="primary"
          data-size="sm"
          onClick={add}
        >
          <Plus className="h-4 w-4 icon-accent" />
          Add Lyrics
        </button>
      </div>

      {showImport && (
        <div className="space-y-2 mb-4">
          <textarea
            value={importText}
            onChange={(e) => setImportText(e.target.value)}
            rows={5}
            placeholder="[00:01.40]First line\n[00:08.50]Next line"
            className="w-full border border-input/80 bg-background/50 rounded-md px-3 py-2 text-sm font-mono"
          />
          <button
            type="button"
            className="btn"
            data-variant="solid"
            data-tone="primary"
            data-size="sm"
            onClick={() => importLrc(importText)}
            disabled={!importText.trim()}
          >
            Import to current entry
          </button>
        </div>
      )}

      <div className="flex flex-wrap gap-2 mb-4">
        {lyrics.map((entry, index) => (
          <button
            key={index}
            type="button"
            onClick={() => setActive(index)}
            className="btn"
            data-size="xs"
            data-variant={active === index ? "solid" : "soft"}
            data-tone="primary"
          >
            Lyrics {index + 1}
            {entry.syncText?.length ? ` (${entry.syncText.length})` : ""}
            {lyrics.length > 1 && (
              <span
                title="Remove lyrics"
                onClick={(event) => {
                  event.stopPropagation();
                  remove(index);
                }}
              >
                <Trash2 className="h-3 w-3" />
              </span>
            )}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div className="space-y-2">
          <label className="text-sm font-semibold text-foreground/80">
            Language
          </label>
          <input
            value={current.language ?? ""}
            onChange={(e) => update(active, { language: e.target.value })}
            placeholder="eng"
            maxLength={3}
            className="w-full border border-input/80 bg-background/50 rounded-md px-3 py-2 text-sm"
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-semibold text-foreground/80">
            Descriptor
          </label>
          <input
            value={current.descriptor ?? ""}
            onChange={(e) => update(active, { descriptor: e.target.value })}
            placeholder="Lyrics"
            className="w-full border border-input/80 bg-background/50 rounded-md px-3 py-2 text-sm"
          />
        </div>
      </div>

      {lines.length > 0 && (
        <div className="space-y-2 mb-4">
          <div className="flex items-center gap-1 text-sm font-semibold text-foreground/80">
            <Clock className="h-4 w-4 icon-accent" />
            Timed lines
          </div>
          {lines.map((line, index) => (
            <div key={index} className="flex gap-2">
              <input
                type="number"
                value={line.timestamp ?? 0}
                onChange={(e) =>
                  updateLine(index, line.text, Number(e.target.value))
                }
                className="w-32 border border-input/80 bg-background/50 rounded-md px-3 py-2 text-sm"
              />
              <input
                value={line.text}
                onChange={(e) =>
                  updateLine(index, e.target.value, line.timestamp ?? 0)
                }
                className="flex-1 border border-input/80 bg-background/50 rounded-md px-3 py-2 text-sm"
              />
              <button
                type="button"
                className="btn"
                data-variant="soft"
                data-tone="danger"
                data-size="xs"
                onClick={() =>
                  update(active, {
                    syncText: lines.filter((_, i) => i !== index),
                  })
                }
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      <textarea
        value={lyricsToText(current)}
        onChange={(e) => {
          const parsed = parseLrc(e.target.value);
          update(active, parsed ?? { text: e.target.value, syncText: [] });
        }}
        rows={8}
        placeholder="Lyrics text or LRC"
        className="w-full border border-input/80 bg-background/50 rounded-md px-3 py-2 text-sm"
      />
    </section>
  );
}
