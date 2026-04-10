import Link from "next/link";
import { getAllScars } from "@/lib/mdx";
import SearchableScarList from "@/components/SearchableScarList";

export const dynamic = "force-dynamic";

export default async function Home() {
  const scars = await getAllScars();

  return (
    <div className="min-h-screen bg-zinc-950">
      {/* Subtle gradient backdrop */}
      <div className="fixed inset-0 bg-gradient-to-br from-indigo-950/20 via-zinc-950 to-zinc-950 pointer-events-none" />

      <div className="relative max-w-3xl mx-auto px-6 py-12">
        {/* Header */}
        <header className="mb-10">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-semibold text-zinc-100 tracking-tight">
                dev
                <span className="text-indigo-400/90">Scars</span>
              </h1>
              <p className="text-sm text-zinc-500 mt-1">
                errors encountered · lessons learned
              </p>
            </div>

            <Link
              href="/scars/new"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600/60 hover:bg-indigo-600/80 text-indigo-100 text-sm font-medium border border-indigo-500/25 transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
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
                  d="M12 4v16m8-8H4"
                />
              </svg>
              Log New Scar
            </Link>
          </div>

          {/* Stats bar */}
          <div className="flex items-center gap-6 px-4 py-3 rounded-xl bg-zinc-800/20 border border-zinc-800/40">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500/60" />
              <span className="text-xs text-zinc-500">
                <span className="text-zinc-300 font-medium">
                  {scars.length}
                </span>{" "}
                scars logged
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-indigo-500/60" />
              <span className="text-xs text-zinc-500">
                <span className="text-zinc-300 font-medium">
                  {new Set(scars.flatMap((s) => s.tags)).size}
                </span>{" "}
                unique tags
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-amber-500/60" />
              <span className="text-xs text-zinc-500">
                powered by{" "}
                <span className="text-zinc-400">GitHub</span>
              </span>
            </div>
          </div>
        </header>

        {/* Main content */}
        <main>
          <SearchableScarList scars={scars} />
        </main>

        {/* Footer */}
        <footer className="mt-16 pt-8 border-t border-zinc-800/30">
          <p className="text-center text-[11px] text-zinc-700">
            devScars — your personal error field guide
          </p>
        </footer>
      </div>
    </div>
  );
}
