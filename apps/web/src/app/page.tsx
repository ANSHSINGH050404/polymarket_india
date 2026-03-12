import Link from "next/link";
import { AuthButton } from "@/components/auth-button";
import { SessionDebug } from "@/components/session-debug";

export default function HomePage() {
  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-10 p-6">
      <header className="flex items-start justify-between gap-6">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">
            Polymarket India (No-Money)
          </h1>
          <p className="text-sm text-slate-600">
            Social prediction game MVP: create markets, predict, track streaks.
          </p>
        </div>
        <AuthButton />
      </header>

      <nav className="flex flex-wrap gap-2">
        <Link
          className="rounded-md bg-slate-900 px-3 py-2 text-sm font-medium text-white ring-1 ring-inset ring-slate-900 hover:bg-slate-800"
          href="/feed"
        >
          Feed
        </Link>
        <Link
          className="rounded-md bg-white px-3 py-2 text-sm font-medium text-slate-800 ring-1 ring-inset ring-slate-200 hover:bg-slate-50"
          href="/markets"
        >
          Markets
        </Link>
      </nav>

      <section className="space-y-2">
        <h2 className="text-sm font-medium text-slate-700">Session</h2>
        <SessionDebug />
      </section>
    </main>
  );
}