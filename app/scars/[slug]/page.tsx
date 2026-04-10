import Link from "next/link";
import { notFound } from "next/navigation";
import { getScarBySlug } from "@/lib/mdx";

export const dynamic = "force-dynamic";

const DIFFICULTY_COLORS: Record<string, string> = {
  Easy: "bg-emerald-500/12 text-emerald-400 border-emerald-500/25",
  Medium: "bg-sky-500/12 text-sky-400 border-sky-500/25",
  Hard: "bg-amber-500/12 text-amber-400 border-amber-500/25",
  Complex: "bg-rose-500/12 text-rose-400 border-rose-500/25",
  "Multi Step": "bg-purple-500/12 text-purple-400 border-purple-500/25",
};

export default async function ScarPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const scar = await getScarBySlug(slug);

  if (!scar) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-zinc-950">
      {/* Subtle gradient backdrop */}
      <div className="fixed inset-0 bg-gradient-to-br from-indigo-950/20 via-zinc-950 to-zinc-950 pointer-events-none" />

      <div className="relative max-w-3xl mx-auto px-6 py-12">
        {/* Back link */}
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm text-zinc-500 hover:text-zinc-300 transition-colors mb-8"
        >
          <svg
            className="w-4 h-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M15 19l-7-7 7-7"
            />
          </svg>
          Back to dashboard
        </Link>

        {/* Title & Meta */}
        <header className="mb-8">
          <h1 className="text-xl font-semibold text-zinc-100 leading-relaxed tracking-tight mb-4">
            {scar.title}
          </h1>

          <div className="flex flex-wrap items-center gap-3">
            {/* Difficulty badge */}
            <span
              className={`px-3 py-1 text-xs rounded-lg border font-medium ${
                DIFFICULTY_COLORS[scar.difficulty] ||
                DIFFICULTY_COLORS["Medium"]
              }`}
            >
              {scar.difficulty}
            </span>

            {/* Date */}
            <span className="text-xs text-zinc-500">{scar.date}</span>

            {/* Tags */}
            <div className="flex flex-wrap gap-1.5">
              {scar.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-2.5 py-0.5 text-[10px] rounded-md bg-zinc-800/50 text-zinc-400 border border-zinc-700/25"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </header>

        {/* Error message block */}
        {scar.errorMessage && (
          <div className="mb-8 p-4 rounded-xl bg-red-500/5 border border-red-500/15">
            <p className="text-[10px] uppercase tracking-widest text-red-400/60 mb-2 font-medium">
              Error Message
            </p>
            <pre className="text-sm text-red-300/80 font-mono whitespace-pre-wrap break-words leading-relaxed">
              {scar.errorMessage}
            </pre>
          </div>
        )}

        {/* Solution body */}
        <article className="scar-content p-6 rounded-2xl bg-zinc-900/30 border border-zinc-800/30">
          <div
            className="prose prose-invert prose-sm max-w-none 
              prose-headings:text-zinc-200 prose-headings:font-medium
              prose-p:text-zinc-400 prose-p:leading-relaxed
              prose-a:text-indigo-400 prose-a:no-underline hover:prose-a:underline
              prose-code:text-indigo-300 prose-code:bg-zinc-800/60 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded-md prose-code:text-xs
              prose-pre:bg-zinc-800/50 prose-pre:border prose-pre:border-zinc-700/30 prose-pre:rounded-xl
              prose-strong:text-zinc-200
              prose-li:text-zinc-400
              prose-blockquote:border-indigo-500/30 prose-blockquote:text-zinc-400"
            dangerouslySetInnerHTML={{
              __html: scar.htmlContent || "<p>No solution content.</p>",
            }}
          />
        </article>

        {/* Footer */}
        <footer className="mt-12 pt-6 border-t border-zinc-800/25">
          <p className="text-center text-[11px] text-zinc-700">
            devScars — filed under{" "}
            <span className="text-zinc-500">
              {scar.tags.join(", ")}
            </span>
          </p>
        </footer>
      </div>
    </div>
  );
}
