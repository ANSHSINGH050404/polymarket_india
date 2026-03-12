import Link from "next/link";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { createMarket } from "@/app/markets/new/actions";

export const dynamic = "force-dynamic";

export default async function NewMarketPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/");

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 p-6">
      <header className="flex items-start justify-between gap-6">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">Create Market</h1>
          <p className="text-sm text-slate-600">
            Create a question people can predict on.
          </p>
        </div>
        <Link
          className="rounded-md bg-white px-3 py-2 text-sm font-medium text-slate-800 ring-1 ring-inset ring-slate-200 hover:bg-slate-50"
          href="/markets"
        >
          Back
        </Link>
      </header>

      <form
        action={createMarket}
        className="space-y-4 rounded-xl bg-white p-5 ring-1 ring-slate-200"
      >
        <label className="block space-y-1">
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-600">
            Title
          </div>
          <input
            className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm outline-none ring-slate-300 focus:ring-2"
            name="title"
            placeholder="Will India win the next T20 series?"
            required
          />
        </label>

        <label className="block space-y-1">
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-600">
            Description (optional)
          </div>
          <textarea
            className="min-h-24 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm outline-none ring-slate-300 focus:ring-2"
            name="description"
            placeholder="Resolution rules, sources, what counts, etc."
          />
        </label>

        <label className="block space-y-1">
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-600">
            Options
          </div>
          <input
            className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm outline-none ring-slate-300 focus:ring-2"
            name="options"
            placeholder="YES, NO  (or: AAP, BJP, INC)"
          />
          <p className="text-xs text-slate-500">Leave empty for default YES/NO.</p>
        </label>

        <label className="block space-y-1">
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-600">
            Closes At (optional)
          </div>
          <input
            className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm outline-none ring-slate-300 focus:ring-2"
            name="closesAt"
            type="datetime-local"
          />
        </label>

        <button
          className="w-full rounded-md bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
          type="submit"
        >
          Create Market
        </button>
      </form>
    </main>
  );
}