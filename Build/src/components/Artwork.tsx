import { useEffect, useMemo, useState } from "react";
import { Image, Trash2, Upload } from "lucide-react";
import type { OggPicture, PictureType } from "../types/index.d";

interface ArtworkSectionProps {
  pictures: OggPicture[];
  onPicturesChange: (pictures: OggPicture[]) => void;
}

const PICTURE_TYPES: PictureType[] = [
  "Cover (front)",
  "Cover (back)",
  "Leaflet page",
  "Media (e.g. label side of CD)",
  "Lead artist/lead performer/soloist",
  "Artist/performer",
  "Conductor",
  "Band/Orchestra",
  "Composer",
  "Lyricist/text writer",
  "Recording Location",
  "During recording",
  "During performance",
  "Movie/video screen capture",
  "A bright coloured fish",
  "Illustration",
  "Band/artist logotype",
  "Publisher/Studio logotype",
  "32x32 pixels 'file icon' (PNG only)",
  "Other file icon",
  "Other",
];

async function firstFrame(file: File): Promise<Uint8Array | null> {
  try {
    if (typeof createImageBitmap !== "function") return null;
    const bitmap = await createImageBitmap(file);
    const canvas = document.createElement("canvas");
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const context = canvas.getContext("2d");
    if (!context) return null;
    context.drawImage(bitmap, 0, 0);
    bitmap.close();
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/png"),
    );
    return blob ? new Uint8Array(await blob.arrayBuffer()) : null;
  } catch {
    return null;
  }
}

export function ArtworkSection({
  pictures,
  onPicturesChange,
}: ArtworkSectionProps) {
  const [error, setError] = useState<string | null>(null);
  const [type, setType] = useState<PictureType>("Cover (front)");

  const urls = useMemo(
    () =>
      pictures.map((picture) =>
        URL.createObjectURL(
          new Blob([picture.data as unknown as BlobPart], {
            type: picture.format || "image/jpeg",
          }),
        ),
      ),
    [pictures],
  );

  useEffect(() => () => urls.forEach((url) => URL.revokeObjectURL(url)), [urls]);

  const update = (index: number, patch: Partial<OggPicture>) => {
    onPicturesChange(
      pictures.map((picture, i) =>
        i === index ? { ...picture, ...patch } : picture,
      ),
    );
  };

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    setError(null);
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please select an image file");
      return;
    }
    if (file.size > 32 * 1024 * 1024) {
      setError("Image must be under 32 MB");
      return;
    }

    const data = new Uint8Array(await file.arrayBuffer());
    const next: OggPicture = {
      data,
      format: file.type || "image/jpeg",
      description: "",
      name: file.name,
      type,
    };

    const animated =
      file.type === "image/apng" ||
      file.type === "image/webp" ||
      /\.apng$/i.test(file.name);

    if (animated) {
      const still = await firstFrame(file);
      if (still) {
        next.description = "Animated cover";
        onPicturesChange([
          ...pictures,
          {
            data: still,
            format: "image/png",
            description: "Still frame fallback (APNG/aWebP)",
            name: file.name.replace(/\.[^.]+$/, "-fallback.png"),
            type: "Cover (front)",
          },
          next,
        ]);
        event.target.value = "";
        return;
      }
    }

    onPicturesChange([...pictures, next]);
    event.target.value = "";
  };

  return (
    <section className="glass-panel p-6 sm:p-8">
      <div className="mb-4">
        <p className="micro-label">Artwork</p>
        <h2 className="text-lg font-semibold">Pictures &amp; Animated Covers</h2>
        <p className="text-xs text-muted-foreground mt-1">
          Stored as METADATA_BLOCK_PICTURE comments. APNG/aWebP uploads get a
          generated still-frame fallback for players without animation support.
        </p>
      </div>

      {error && <p className="text-sm text-destructive mb-3">{error}</p>}

      <div className="flex flex-wrap items-end gap-3 mb-5">
        <div className="space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wide text-foreground/70">
            Picture type
          </label>
          <select
            value={type}
            onChange={(e) => setType(e.target.value as PictureType)}
            className="border border-input/80 bg-background/50 rounded-md px-3 py-2 text-sm"
          >
            {PICTURE_TYPES.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </div>
        <label
          className="btn"
          data-variant="soft"
          data-tone="primary"
          data-size="sm"
        >
          <Upload className="h-4 w-4 icon-accent" />
          Add Picture
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="sr-only"
          />
        </label>
      </div>

      {pictures.length === 0 ? (
        <div className="text-center text-muted-foreground py-8">
          <Image className="h-10 w-10 mx-auto mb-2 opacity-50" />
          <p className="text-sm">No pictures attached</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {pictures.map((picture, index) => (
            <div
              key={`${picture.name ?? "picture"}-${index}`}
              className="rounded-xl border border-primary/20 bg-primary/5 p-3 space-y-3"
            >
              <img
                src={urls[index]}
                alt={picture.description || picture.type || "Picture"}
                className="h-32 w-full rounded-lg object-cover"
              />
              <div className="space-y-2">
                <select
                  value={picture.type ?? "Other"}
                  onChange={(e) =>
                    update(index, { type: e.target.value as PictureType })
                  }
                  className="w-full border border-input/80 bg-background/50 rounded-md px-2 py-1 text-xs"
                >
                  {PICTURE_TYPES.map((value) => (
                    <option key={value} value={value}>
                      {value}
                    </option>
                  ))}
                </select>
                <input
                  value={picture.description}
                  onChange={(e) =>
                    update(index, { description: e.target.value })
                  }
                  placeholder="Description"
                  className="w-full border border-input/80 bg-background/50 rounded-md px-2 py-1 text-xs"
                />
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[0.65rem] text-muted-foreground">
                    {picture.format}
                  </span>
                  <button
                    type="button"
                    className="btn"
                    data-variant="soft"
                    data-tone="danger"
                    data-size="xs"
                    onClick={() =>
                      onPicturesChange(
                        pictures.filter((_, i) => i !== index),
                      )
                    }
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
