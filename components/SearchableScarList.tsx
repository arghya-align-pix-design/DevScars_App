"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import type { ScarData } from "@/lib/mdx";
import { searchScarsWithAI } from "@/app/actions/search";

const DIFFICULTY_COLORS: Record<string, string> = {
  Easy: "bg-emerald-500/12 text-emerald-400 border-emerald-500/20",
  Medium: "bg-sky-500/12 text-sky-400 border-sky-500/20",
  Hard: "bg-amber-500/12 text-amber-400 border-amber-500/20",
  Complex: "bg-rose-500/12 text-rose-400 border-rose-500/20",
  "Multi Step": "bg-purple-500/12 text-purple-400 border-purple-500/20",
};

interface Props {
  scars: ScarData[];
}

export default function SearchableScarList({ scars }: Props) {
  const [query, setQuery] = useState("");
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [aiResults, setAiResults] = useState<
    { slug: string; title: string; similarity: number }[] | null
  >(null);
  const [isPending, startTransition] = useTransition();

  // Extract unique tags from all scars
  const allTags = Array.from(
    new Set(scars.flatMap((s) => s.tags))
  ).sort();

  // Filter scars based on tag and text
  const filteredScars = aiResults
    ? scars.filter((s) =>
        aiResults.some((r) => r.slug === s.slug)
      )
    : scars.filter((s) => {
        const matchesTag = !activeTag || s.tags.includes(activeTag);
        const matchesQuery =
          !query ||
          s.title.toLowerCase().includes(query.toLowerCase()) ||
          s.tags.some((t) =>
            t.toLowerCase().includes(query.toLowerCase())
          );
        return matchesTag && matchesQuery;
      });

  // Sort AI results by similarity
  if (aiResults) {
    filteredScars.sort((a, b) => {
      const simA =
        aiResults.find((r) => r.slug === a.slug)?.similarity || 0;
      const simB =
        aiResults.find((r) => r.slug === b.slug)?.similarity || 0;
      return simB - simA;
    });
  }

  const handleAISearch = () => {
    if (!query.trim()) return;

    startTransition(async () => {
      const results = await searchScarsWithAI(query);
      setAiResults(results);
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAISearch();
    }
  };

  const clearAI = () => {
    setAiResults(null);
    setQuery("");
  };

  return (
    <div className="space-y-6">
      {/* Search bar */}
      <div className="relative">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <svg
              className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            <input
              id="search-scars"
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                if (aiResults) setAiResults(null);
              }}
              onKeyDown={handleKeyDown}
              placeholder="Search errors or paste one for AI match..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-zinc-800/50 border border-zinc-700/40 text-zinc-200 placeholder:text-zinc-500 text-sm focus:outline-none focus:border-indigo-500/40 focus:ring-1 focus:ring-indigo-500/15 transition-all duration-300"
            />
          </div>
          <button
            type="button"
            onClick={handleAISearch}
            disabled={isPending || !query.trim()}
            className="px-4 py-2.5 rounded-xl bg-indigo-600/60 hover:bg-indigo-600/80 text-indigo-100 text-sm font-medium border border-indigo-500/25 transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed whitespace-nowrap cursor-pointer"
          >
            {isPending ? (
              <span className="inline-flex items-center gap-1.5">
                <svg
                  className="animate-spin h-3.5 w-3.5"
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
                Searching...
              </span>
            ) : (
              "✦ AI Search"
            )}
          </button>
        </div>

        {aiResults && (
          <button
            type="button"
            onClick={clearAI}
            className="mt-2 text-xs text-indigo-400 hover:text-indigo-300 transition-colors cursor-pointer"
          >
            ← Clear AI results · showing {filteredScars.length} matches
          </button>
        )}
      </div>

      {/* Tag pills */}
      {allTags.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => {
              setActiveTag(null);
              setAiResults(null);
            }}
            className={`px-3 py-1.5 text-xs rounded-lg border transition-all duration-200 cursor-pointer ${
              !activeTag
                ? "bg-zinc-700/50 text-zinc-200 border-zinc-600/40"
                : "bg-zinc-800/30 text-zinc-500 border-zinc-700/20 hover:text-zinc-300"
            }`}
          >
            All
          </button>
          {allTags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => {
                setActiveTag(activeTag === tag ? null : tag);
                setAiResults(null);
              }}
              className={`px-3 py-1.5 text-xs rounded-lg border transition-all duration-200 cursor-pointer ${
                activeTag === tag
                  ? "bg-indigo-500/15 text-indigo-400 border-indigo-500/30"
                  : "bg-zinc-800/30 text-zinc-500 border-zinc-700/20 hover:text-zinc-300 hover:border-zinc-600/30"
              }`}
            >
              {tag}
            </button>
          ))}
        </div>
      )}

      {/* Scar list */}
      <div className="space-y-3">
        {filteredScars.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-zinc-600 text-5xl mb-4">∅</div>
            <p className="text-zinc-500 text-sm">
              No scars found.{" "}
              {query
                ? "Try a different search."
                : "Start by logging your first error!"}
            </p>
          </div>
        ) : (
          filteredScars.map((scar, index) => {
            const aiMatch = aiResults?.find(
              (r) => r.slug === scar.slug
            );

            return (
              <Link
                key={scar.slug}
                href={`/scars/${scar.slug}`}
                className="group block"
                style={{
                  animationDelay: `${index * 40}ms`,
                }}
              >
                <div className="px-5 py-4 rounded-xl bg-zinc-800/30 border border-zinc-700/25 hover:border-zinc-600/40 hover:bg-zinc-800/50 transition-all duration-300">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      {/* Title */}
                      <h3 className="text-sm font-medium text-zinc-200 group-hover:text-zinc-100 transition-colors line-clamp-2 leading-relaxed">
                        {scar.title}
                      </h3>

                      {/* Error message preview */}
                      {scar.errorMessage && (
                        <p className="mt-1.5 text-xs text-red-400/70 font-mono line-clamp-1 bg-red-500/5 px-2 py-1 rounded-md inline-block">
                          {scar.errorMessage}
                        </p>
                      )}

                      {/* Tags */}
                      <div className="flex flex-wrap gap-1 mt-2.5">
                        {scar.tags.slice(0, 5).map((tag) => (
                          <span
                            key={tag}
                            className="px-2 py-0.5 text-[10px] rounded-md bg-zinc-700/30 text-zinc-500 border border-zinc-700/20"
                          >
                            {tag}
                          </span>
                        ))}
                        {scar.tags.length > 5 && (
                          <span className="text-[10px] text-zinc-600">
                            +{scar.tags.length - 5}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-2 shrink-0">
                      {/* Difficulty badge */}
                      <span
                        className={`px-2.5 py-1 text-[10px] rounded-lg border font-medium ${
                          DIFFICULTY_COLORS[scar.difficulty] ||
                          DIFFICULTY_COLORS["Medium"]
                        }`}
                      >
                        {scar.difficulty}
                      </span>

                      {/* Date */}
                      <span className="text-[10px] text-zinc-600">
                        {scar.date}
                      </span>

                      {/* AI similarity score */}
                      {aiMatch && (
                        <span className="text-[10px] text-indigo-400/80">
                          {(aiMatch.similarity * 100).toFixed(0)}% match
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </Link>
            );
          })
        )}
      </div>

      {/* Count */}
      <div className="text-center pt-2">
        <p className="text-[11px] text-zinc-600">
          {filteredScars.length} of {scars.length} scars
        </p>
      </div>
    </div>
  );
}
