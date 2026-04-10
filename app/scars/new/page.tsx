import Link from "next/link";
import AddScarForm from "@/components/AddScarForm";

export const metadata = {
  title: "Log New Scar | devScars",
  description: "Record a new error encounter and its solution.",
};

export default function NewScarPage() {
  return (
    <div className="min-h-screen bg-zinc-950">
      {/* Subtle gradient backdrop */}
      <div className="fixed inset-0 bg-gradient-to-br from-indigo-950/20 via-zinc-950 to-zinc-950 pointer-events-none" />

      <div className="relative max-w-2xl mx-auto px-6 py-12">
        {/* Header */}
        <div className="mb-8">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm text-zinc-500 hover:text-zinc-300 transition-colors mb-6"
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

          <h1 className="text-2xl font-semibold text-zinc-100 tracking-tight">
            Log a New{" "}
            <span className="text-indigo-400/90">Scar</span>
          </h1>
          <p className="text-sm text-zinc-500 mt-2">
            Document the error you faced and how you resolved it. This
            gets saved directly to your GitHub repo.
          </p>
        </div>

        {/* Form */}
        <div className="p-6 rounded-2xl bg-zinc-900/40 border border-zinc-800/40 backdrop-blur-sm">
          <AddScarForm />
        </div>
      </div>
    </div>
  );
}
