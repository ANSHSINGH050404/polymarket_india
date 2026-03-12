import Link from "next/link";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function MarketsPage() {
  const markets = await prisma.market.findMany({
    select: {
      id: true,
      slug: true,
      title: true,
      status: true,
      createdAt: true
    },
    orderBy: { createdAt: "desc" },
    take: 50
  });

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-6">
      <header className="flex items-start justify-between gap-6">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">Markets</h1>
          <p className="text-sm text-slate-600">Browse what's live.</p>
        </div>
        <div className="flex gap-2">
          <Link
            className="rounded-md bg-slate-900 px-3 py-2 text-sm font-medium text-white ring-1 ring-inset ring-slate-900 hover:bg-slate-800"
            href="/markets/new"
          >
            Create
          </Link>
          <Link
            className="rounded-md bg-white px-3 py-2 text-sm font-medium text-slate-800 ring-1 ring-inset ring-slate-200 hover:bg-slate-50"
            href="/"
          >
            Home
          </Link>
        </div>
      </header>

      {markets.length === 0 ? (
        <div className="rounded-xl bg-white p-5 ring-1 ring-slate-200">
          <p className="text-sm text-slate-700">No markets yet.</p>
          <Link
            className="mt-3 inline-block text-sm font-semibold text-slate-900 underline decoration-slate-300 underline-offset-4 hover:decoration-slate-500"
            href="/markets/new"
          >
            Create the first one
          </Link>
        </div>
      ) : (
        <ul className="space-y-3">
          {markets.map((m) => (
            <li
              key={m.id}
              className="rounded-xl bg-white p-5 ring-1 ring-slate-200"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <Link
                  href={`/markets/${m.slug}`}
                  className="text-sm font-semibold text-slate-900 underline decoration-slate-300 underline-offset-4 hover:decoration-slate-500"
                >
                  {m.title}
                </Link>
                <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-700">
                  {m.status}
                </span>
              </div>
              <div className="mt-2 text-xs text-slate-500">
                {m.createdAt.toLocaleString()}
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}