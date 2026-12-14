import { useState, useCallback, useEffect, useRef } from "react";
import { Music, Bug } from "lucide-react";
import { FileUploadSection } from "./Upload";
import { BasicTagsSection } from "./BasicTags";
import { ArtworkSection } from "./Artwork";
import { LyricsSection } from "./SyncedLyrics";
import { ReplayGainSection } from "./ReplayGain";
import { CustomCommentsSection } from "./CustomComments";
import { ProcessButton } from "./Process";
import { AlertMessage } from "./Alert";
import { ThemeToggle } from "./ThemeToggle";
import { ViewInfo } from "./ViewInfo";
import { useOGGProcessor } from "../hooks/useOGGProcessor";
import { useOGGLoader } from "../hooks/useOGGLoader";
import { DEFAULT_TAGS, isSupportedOggFile } from "../utils/constants";
import type {
  OggCustomComment,
  OggFileInfo,
  OggLyricsEntry,
  OggMetadata,
  OggPicture,
  OggTags,
} from "../types/index.d";

function emptyMetadata(): OggMetadata {
  return {
    tags: { ...DEFAULT_TAGS },
    pictures: [],
    lyrics: [],
    custom: [],
  };
}

export default function App() {
  const [file, setFile] = useState<File | null>(null);
  const [originalBytes, setOriginalBytes] = useState<Uint8Array | null>(null);
  const [metadata, setMetadata] = useState<OggMetadata>(emptyMetadata);
  const [info, setInfo] = useState<OggFileInfo | null>(null);
  const [showEruda, setShowEruda] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [metadataSummary, setMetadataSummary] = useState("");
  const activeFileSignature = useRef("");

  const { isProcessing, updateFile, downloadFile } = useOGGProcessor();
  const { isLoading: isReadingMetadata, loadMetadata } = useOGGLoader();

  useEffect(() => {
    if (typeof window !== "undefined") {
      import("eruda").then((eruda) => {
        if (showEruda) {
          eruda.default.init();
          eruda.default.show();
        } else {
          eruda.default.hide();
        }
      });
    }
  }, [showEruda]);

  const buildFileSignature = useCallback(
    (target: File) => `${target.name}:${target.lastModified}:${target.size}`,
    [],
  );

  const handleFileUpload = useCallback(
    async (uploadedFile: File | null) => {
      if (!uploadedFile) {
        activeFileSignature.current = "";
        setFile(null);
        setOriginalBytes(null);
        setMetadata(emptyMetadata());
        setInfo(null);
        setMetadataSummary("");
        setSuccess(null);
        setError(null);
        return;
      }

      if (!isSupportedOggFile(uploadedFile)) {
        setError(
          "Please upload a valid Ogg-family file (.ogg, .oga, .opus, .flac, .spx)",
        );
        setSuccess(null);
        return;
      }

      const signature = buildFileSignature(uploadedFile);
      activeFileSignature.current = signature;

      setFile(uploadedFile);
      setError(null);
      setSuccess("File loaded. Reading Vorbis comments...");
      setMetadataSummary("Scanning embedded metadata...");
      setMetadata(emptyMetadata());
      setInfo(null);

      try {
        const result = await loadMetadata(uploadedFile);
        if (activeFileSignature.current !== signature) return;

        const bytes = new Uint8Array(await uploadedFile.arrayBuffer());
        setOriginalBytes(bytes);
        setMetadata({
          tags: { ...DEFAULT_TAGS, ...result.tags },
          pictures: result.pictures,
          lyrics: result.lyrics,
          custom: result.custom,
        });
        setInfo(result.info);

        const importedFieldCount = Object.values(result.tags).filter(
          (value) => typeof value === "string" && value.trim().length > 0,
        ).length;
        const totalFields =
          importedFieldCount +
          result.pictures.length +
          result.lyrics.length +
          result.custom.length;

        setMetadataSummary(
          totalFields > 0
            ? `Imported ${importedFieldCount} tag${importedFieldCount === 1 ? "" : "s"}, ${result.pictures.length} picture${result.pictures.length === 1 ? "" : "s"}, ${result.lyrics.length} lyric entr${result.lyrics.length === 1 ? "y" : "ies"}, and ${result.custom.length} raw field${result.custom.length === 1 ? "" : "s"}.`
            : "No Vorbis comments found.",
        );
        setSuccess(
          totalFields > 0
            ? "Existing metadata imported. Continue editing below."
            : "File loaded. Add or update tags below.",
        );
      } catch (loaderErr) {
        if (activeFileSignature.current !== signature) return;
        console.error("Failed to parse metadata", loaderErr);
        setMetadataSummary("");
        setError(
          "Loaded file, but could not read embedded metadata automatically.",
        );
        setSuccess(null);
      }
    },
    [loadMetadata, buildFileSignature],
  );

  const handleTagChange = (field: keyof OggTags, value: string) => {
    setMetadata((prev) => ({
      ...prev,
      tags: { ...prev.tags, [field]: value },
    }));
  };

  const handlePicturesChange = (pictures: OggPicture[]) => {
    setMetadata((prev) => ({ ...prev, pictures }));
  };

  const handleLyricsChange = (lyrics: OggLyricsEntry[]) => {
    setMetadata((prev) => ({ ...prev, lyrics }));
  };

  const handleCustomChange = (custom: OggCustomComment[]) => {
    setMetadata((prev) => ({ ...prev, custom }));
  };

  const handleProcess = async () => {
    if (!file || !originalBytes) return;
    setError(null);
    setSuccess(null);

    const result = await updateFile(originalBytes, metadata, file.name);

    if (result.success && result.bytes && result.outputName) {
      downloadFile(result.bytes, result.outputName);
      setSuccess(result.message);
    } else {
      setError(result.message);
    }
  };

  const populatedFields = Object.values(metadata.tags).filter(
    (value) => typeof value === "string" && value.trim().length > 0,
  ).length;

  const sessionStats = [
    {
      label: "Tag fields set",
      value: populatedFields.toString(),
      helper: "Vorbis comments to write",
    },
    {
      label: "Lyrics",
      value: metadata.lyrics.length.toString(),
      helper: "LYRICS comment entries",
    },
    {
      label: "Artwork",
      value: metadata.pictures.length.toString(),
      helper: "embedded picture blocks",
    },
  ];

  return (
    <div className="relative min-h-screen overflow-hidden px-4 py-10 sm:px-6">
      <div
        className="pointer-events-none absolute -top-24 -right-16 h-80 w-80 rounded-full blur-3xl opacity-60"
        style={{ backgroundImage: "var(--themegradient-active)" }}
      />
      <div
        className="pointer-events-none absolute bottom-0 left-0 h-72 w-72 rounded-full blur-[140px] opacity-40"
        style={{ backgroundImage: "var(--themegradient-active)" }}
      />

      <main className="relative mx-auto flex max-w-5xl flex-col gap-6">
        <section className="glass-panel p-6 sm:p-8 space-y-6">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
            <div className="space-y-4 lg:max-w-2xl">
              <div className="flex items-center gap-3">
                <div className="rounded-full bg-primary/12 p-3 text-primary shadow-inner shadow-primary/30">
                  <Music className="h-6 w-6 icon-accent" />
                </div>
                <div>
                  <h1 className="text-3xl font-semibold hero-title">
                    <span className="gradient-text inline-block">
                      OGGEditor
                    </span>
                  </h1>
                  <p className="text-sm text-muted-foreground">
                    Full Vorbis-comment editing for Ogg Vorbis, Opus, FLAC,
                    Speex, and OGA files.
                  </p>
                </div>
              </div>
            </div>
            <div className="flex w-full flex-col gap-4 lg:max-w-xs">
              <div className="rounded-2xl border border-primary/25 bg-primary/5 p-4 text-right shadow-inner shadow-primary/10">
                <p className="micro-label justify-end text-primary/80">
                  Current file
                </p>
                <p
                  className={`text-2xl font-semibold ${file ? "text-primary" : "text-muted-foreground"}`}
                >
                  {file ? file.name : "No file loaded"}
                </p>
                <p className="text-xs text-muted-foreground">
                  {file
                    ? "Ready for Vorbis comment tweaks."
                    : "Load an Ogg-family file to unlock controls."}
                </p>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
                <ThemeToggle />
                <button
                  onClick={() => setShowEruda(!showEruda)}
                  type="button"
                  className="btn w-full"
                  data-variant="soft"
                  data-size="sm"
                  data-tone="secondary"
                >
                  <Bug className="h-4 w-4 icon-accent" />
                  {showEruda ? "Hide" : "Show"} Debug
                </button>
              </div>
            </div>
          </div>

          {error && <AlertMessage type="error" message={error} />}
          {success && <AlertMessage type="success" message={success} />}

          <FileUploadSection
            file={file}
            onFileUpload={handleFileUpload}
            isParsingMetadata={isReadingMetadata}
            metadataSummary={metadataSummary}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {sessionStats.map(({ label, value, helper }) => (
              <div
                key={label}
                className="relative overflow-hidden rounded-xl border px-4 py-3 text-sm text-white shadow-lg shadow-primary/30"
                style={{
                  backgroundImage:
                    "var(--stat-card-gradient, var(--themegradient-active))",
                  borderColor: "var(--stat-card-border, transparent)",
                }}
              >
                <div className="pointer-events-none absolute inset-0 bg-black/10" />
                <div className="relative space-y-1">
                  <p className="text-xs font-semibold uppercase tracking-wide text-white/80">
                    {label}
                  </p>
                  <p className="text-2xl font-semibold">{value}</p>
                  <p className="text-xs text-white/80">{helper}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <ViewInfo info={info} />
        <BasicTagsSection tags={metadata.tags} onTagChange={handleTagChange} />
        <ArtworkSection
          pictures={metadata.pictures}
          onPicturesChange={handlePicturesChange}
        />
        <LyricsSection
          lyrics={metadata.lyrics}
          onLyricsChange={handleLyricsChange}
        />
        <ReplayGainSection
          tags={metadata.tags}
          onTagChange={handleTagChange}
        />
        <CustomCommentsSection
          comments={metadata.custom}
          onCommentsChange={handleCustomChange}
        />
        <ProcessButton
          disabled={!file || !originalBytes || isProcessing}
          isProcessing={isProcessing}
          fileName={file?.name}
          onProcess={handleProcess}
        />
      </main>
    </div>
  );
}
