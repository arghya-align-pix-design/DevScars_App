"use client";

import { useState, useEffect, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createScar } from "@/app/actions/scar";
import { extractTagsFromText } from "@/lib/tag-dictionary";
import { DIFFICULTY_LEVELS } from "@/lib/validators";

const DIFFICULTY_COLORS: Record<string, string> = {
  Easy: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  Medium: "bg-sky-500/15 text-sky-400 border-sky-500/30",
  Hard: "bg-amber-500/15 text-amber-400 border-amber-500/30",
  Complex: "bg-rose-500/15 text-rose-400 border-rose-500/30",
  "Multi Step": "bg-purple-500/15 text-purple-400 border-purple-500/30",
};

export default function AddScarForm() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [title, setTitle] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [content, setContent] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [suggestedTags, setSuggestedTags] = useState<string[]>([]);
  const [customTag, setCustomTag] = useState("");
  const [difficulty, setDifficulty] = useState<string>("Medium");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  // Auto-extract tags from title
  useEffect(() => {
    if (title.length > 3) {
      const extracted = extractTagsFromText(title);
      setSuggestedTags(extracted.filter((t) => !tags.includes(t)));
    } else {
      setSuggestedTags([]);
    }
  }, [title, tags]);

  const addTag = (tag: string) => {
    const normalized = tag.toLowerCase().trim();
    if (normalized && !tags.includes(normalized) && tags.length < 15) {
      setTags([...tags, normalized]);
      setSuggestedTags((prev) => prev.filter((t) => t !== normalized));
    }
  };

  const removeTag = (tag: string) => {
    setTags(tags.filter((t) => t !== tag));
  };

  const handleCustomTag = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && customTag.trim()) {
      e.preventDefault();
      addTag(customTag);
      setCustomTag("");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess(false);

    startTransition(async () => {
      const result = await createScar({
        title,
        content,
        tags,
        difficulty,
        errorMessage,
      });

      if (result.success) {
        setSuccess(true);
        setTimeout(() => router.push("/"), 1200);
      } else {
        setError(result.error || "Something went wrong");
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Error title */}
      <div>
        <label
          htmlFor="scar-title"
          className="block text-sm font-medium text-zinc-300 mb-2"
        >
          Error Statement *
        </label>
        <input
          id="scar-title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Cannot read properties of undefined (reading 'map') in React"
          className="w-full px-4 py-3 rounded-xl bg-zinc-800/60 border border-zinc-700/50 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/20 transition-all duration-300"
          required
          minLength={10}
        />
      </div>

      {/* Error Message (optional exact error) */}
      <div>
        <label
          htmlFor="scar-error-msg"
          className="block text-sm font-medium text-zinc-300 mb-2"
        >
          Exact Error Message{" "}
          <span className="text-zinc-500">(optional)</span>
        </label>
        <textarea
          id="scar-error-msg"
          value={errorMessage}
          onChange={(e) => setErrorMessage(e.target.value)}
          placeholder="Paste the exact console error here..."
          rows={3}
          className="w-full px-4 py-3 rounded-xl bg-zinc-800/60 border border-zinc-700/50 text-red-300 placeholder:text-zinc-500 font-mono text-sm focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/20 transition-all duration-300"
        />
      </div>

      {/* Tags */}
      <div>
        <label className="block text-sm font-medium text-zinc-300 mb-2">
          Tags *
        </label>

        {/* Suggested tags */}
        {suggestedTags.length > 0 && (
          <div className="mb-3">
            <p className="text-xs text-zinc-500 mb-1.5">
              ✨ Auto-detected from your title:
            </p>
            <div className="flex flex-wrap gap-1.5">
              {suggestedTags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => addTag(tag)}
                  className="px-2.5 py-1 text-xs rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 hover:bg-indigo-500/20 transition-all duration-200 cursor-pointer"
                >
                  + {tag}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Current tags */}
        <div className="flex flex-wrap gap-1.5 mb-2">
          {tags.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs rounded-lg bg-zinc-700/50 text-zinc-300 border border-zinc-600/30"
            >
              {tag}
              <button
                type="button"
                onClick={() => removeTag(tag)}
                className="text-zinc-500 hover:text-zinc-300 ml-0.5 cursor-pointer"
              >
                ×
              </button>
            </span>
          ))}
        </div>

        {/* Custom tag input */}
        <input
          type="text"
          value={customTag}
          onChange={(e) => setCustomTag(e.target.value)}
          onKeyDown={handleCustomTag}
          placeholder="Type a custom tag and press Enter..."
          className="w-full px-4 py-2.5 rounded-xl bg-zinc-800/60 border border-zinc-700/50 text-zinc-100 placeholder:text-zinc-500 text-sm focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/20 transition-all duration-300"
        />
      </div>

      {/* Difficulty */}
      <div>
        <label className="block text-sm font-medium text-zinc-300 mb-2">
          Difficulty Level *
        </label>
        <div className="flex flex-wrap gap-2">
          {DIFFICULTY_LEVELS.map((level) => (
            <button
              key={level}
              type="button"
              onClick={() => setDifficulty(level)}
              className={`px-4 py-2 text-sm rounded-xl border transition-all duration-200 cursor-pointer ${
                difficulty === level
                  ? DIFFICULTY_COLORS[level]
                  : "bg-zinc-800/40 text-zinc-500 border-zinc-700/30 hover:text-zinc-300"
              }`}
            >
              {level}
            </button>
          ))}
        </div>
      </div>

      {/* Solution content */}
      <div>
        <label
          htmlFor="scar-content"
          className="block text-sm font-medium text-zinc-300 mb-2"
        >
          Solution / Context *{" "}
          <span className="text-zinc-500 text-xs">(Markdown supported)</span>
        </label>
        <textarea
          id="scar-content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Describe the error context and how you solved it. You can use markdown..."
          rows={10}
          className="w-full px-4 py-3 rounded-xl bg-zinc-800/60 border border-zinc-700/50 text-zinc-100 placeholder:text-zinc-500 font-mono text-sm focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/20 transition-all duration-300 resize-y"
          required
          minLength={20}
        />
      </div>

      {/* Error/Success feedback */}
      {error && (
        <div className="px-4 py-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm animate-in fade-in">
          {error}
        </div>
      )}
      {success && (
        <div className="px-4 py-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm animate-in fade-in">
          ✓ Scar logged successfully! Redirecting...
        </div>
      )}

      {/* Submit */}
      <button
        type="submit"
        disabled={isPending}
        className="w-full py-3.5 rounded-xl bg-indigo-600/80 hover:bg-indigo-600 text-white font-medium text-sm border border-indigo-500/30 transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
      >
        {isPending ? (
          <span className="inline-flex items-center gap-2">
            <svg
              className="animate-spin h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
              />
            </svg>
            Saving to GitHub...
          </span>
        ) : (
          "Log This Scar"
        )}
      </button>
    </form>
  );
}
