import { Plus, Trash2, Hash } from "lucide-react";
import type { OggCustomComment } from "../types/index.d";

interface CustomCommentsSectionProps {
  comments: OggCustomComment[];
  onCommentsChange: (comments: OggCustomComment[]) => void;
}

export function CustomCommentsSection({
  comments,
  onCommentsChange,
}: CustomCommentsSectionProps) {
  const update = (
    index: number,
    field: keyof OggCustomComment,
    value: string,
  ) => {
    onCommentsChange(
      comments.map((comment, i) =>
        i === index ? { ...comment, [field]: value } : comment,
      ),
    );
  };

  return (
    <section className="glass-panel p-6 sm:p-8">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <p className="micro-label">Advanced</p>
          <h2 className="text-lg font-semibold">All Vorbis Comments</h2>
          <p className="text-xs text-muted-foreground mt-1">
            Edit any raw key/value fields preserved from the source file.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            onCommentsChange([...comments, { key: "", value: "" }])
          }
          className="btn"
          data-variant="soft"
          data-tone="primary"
          data-size="sm"
        >
          <Plus className="h-4 w-4 icon-accent" />
          Add Field
        </button>
      </div>

      {comments.length === 0 ? (
        <div className="text-center text-muted-foreground py-8">
          <Hash className="h-10 w-10 mx-auto mb-2 opacity-50" />
          <p className="text-sm">No extra Vorbis comments</p>
        </div>
      ) : (
        <div className="space-y-3">
          {comments.map((comment, index) => (
            <div
              key={index}
              className="flex items-center gap-3 rounded-lg border border-primary/20 bg-gradient-to-r from-primary/5 to-secondary/5 p-3"
            >
              <input
                value={comment.key}
                onChange={(e) => update(index, "key", e.target.value)}
                placeholder="KEY"
                className="w-48 border border-input/60 rounded-md px-2 py-1 text-sm bg-background/50"
              />
              <input
                value={comment.value}
                onChange={(e) => update(index, "value", e.target.value)}
                placeholder="Value"
                className="flex-1 border border-input/60 rounded-md px-2 py-1 text-sm bg-background/50"
              />
              <button
                type="button"
                onClick={() =>
                  onCommentsChange(comments.filter((_, i) => i !== index))
                }
                className="btn"
                data-variant="soft"
                data-tone="danger"
                data-size="xs"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
