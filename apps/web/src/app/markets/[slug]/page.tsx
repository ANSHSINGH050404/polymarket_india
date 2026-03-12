import Link from "next/link";
import { notFound } from "next/navigation";
import { getServerSession } from "next-auth";
import { AuthButton } from "@/components/auth-button";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { placePrediction } from "@/app/markets/[slug]/actions";

export const dynamic = "force-dynamic";

export default async function MarketPage({
  params
}: {
  params: { slug: string };
}) {
  const market = await prisma.market.findUnique({
    where: { slug: params.slug },
    include: {
      options: { orderBy: { order: "asc" } },
      createdBy: { select: { id: true, name: true, username: true } }
    }
  });

  if (!market) notFound();

  const session = await getServerSession(authOptions);
  const userId = session?.user?.id ?? null;

  const myPrediction = userId
    ? await prisma.prediction.findUnique({
        where: { userId_marketId: { userId, marketId: market.id } },
        include: { option: { select: { label: true } } }
      })
    : null;

  const predictions = await prisma.prediction.findMany({
    where: { marketId: market.id },
    include: {
      user: { select: { id: true, name: true, username: true } },
      option: { select: { label: true } }
    },
    orderBy: { createdAt: "desc" },
    take: 50
  });

  const now = new Date();
  const isOpen =
    market.status === "OPEN" && (!market.closesAt || market.closesAt > now);

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-6">
      <header className="flex items-start justify-between gap-6">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">{market.title}</h1>
          {market.description ? (
            <p className="text-sm text-slate-600">{market.description}</p>
          ) : null}
        </div>
        <div className="flex flex-wrap items-center justify-end gap-2">
          <AuthButton />
          <Link
            className="rounded-md bg-white px-3 py-2 text-sm font-medium text-slate-800 ring-1 ring-inset ring-slate-200 hover:bg-slate-50"
            href="/markets"
          >
            Markets
          </Link>
          <Link
            className="rounded-md bg-white px-3 py-2 text-sm font-medium text-slate-800 ring-1 ring-inset ring-slate-200 hover:bg-slate-50"
            href="/feed"
          >
            Feed
          </Link>
        </div>
      </header>

      <section className="rounded-xl bg-white p-5 ring-1 ring-slate-200">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs font-semibold text-slate-600">
            Status: <span className="text-slate-900">{market.status}</span>
          </div>
          <div className="text-xs text-slate-500">
            Created {market.createdAt.toLocaleString()}
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-xs text-slate-600">
          <div>
            Creator:{" "}
            <span className="font-semibold text-slate-900">
              {market.createdBy.name ?? market.createdBy.username ?? "Unknown"}
            </span>
          </div>
          {market.closesAt ? (
            <div>
              Closes:{" "}
              <span className="font-semibold text-slate-900">
                {market.closesAt.toLocaleString()}
              </span>
            </div>
          ) : null}
        </div>

        <div className="mt-4 space-y-2">
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-600">
            Options
          </div>
          <ul className="flex flex-wrap gap-2">
            {market.options.map((o) => (
              <li
                key={o.id}
                className="rounded-md bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-800"
              >
                {o.label}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="rounded-xl bg-white p-5 ring-1 ring-slate-200">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-600">
            Your Prediction
          </h2>
          <span
            className={`rounded-md px-2 py-1 text-xs font-semibold ${
              isOpen
                ? "bg-emerald-50 text-emerald-700"
                : "bg-slate-100 text-slate-700"
            }`}
          >
            {isOpen ? "Open" : "Closed"}
          </span>
        </div>

        {myPrediction ? (
          <p className="mt-2 text-sm text-slate-700">
            Current: <span className="font-semibold">{myPrediction.option.label}</span>{" "}
            at <span className="font-semibold">{Math.round(myPrediction.probability * 100)}%</span>
          </p>
        ) : null}

        {!userId ? (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-slate-700">Sign in to place a prediction.</p>
            <AuthButton />
          </div>
        ) : !isOpen ? (
          <p className="mt-3 text-sm text-slate-700">
            This market is closed.
          </p>
        ) : (
          <form action={placePrediction} className="mt-4 space-y-4">
            <input type="hidden" name="marketId" value={market.id} />
            <input type="hidden" name="slug" value={market.slug} />

            <div className="space-y-2">
              <div className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                Choose an option
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                {market.options.map((o, index) => (
                  <label
                    key={o.id}
                    className="flex cursor-pointer items-center gap-2 rounded-md border border-slate-200 px-3 py-2 text-sm text-slate-800 hover:bg-slate-50"
                  >
                    <input
                      type="radio"
                      name="optionId"
                      value={o.id}
                      defaultChecked={
                        myPrediction ? myPrediction.optionId === o.id : index === 0
                      }
                    />
                    <span className="font-medium">{o.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <label className="block space-y-2">
              <div className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                Confidence (0-100)
              </div>
              <input
                className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm outline-none ring-slate-300 focus:ring-2"
                name="probability"
                type="number"
                min={0}
                max={100}
                step={1}
                defaultValue={
                  myPrediction ? Math.round(myPrediction.probability * 100) : 50
                }
                required
              />
            </label>

            <button
              className="w-full rounded-md bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
              type="submit"
            >
              {myPrediction ? "Update Prediction" : "Place Prediction"}
            </button>

            <p className="text-xs text-slate-500">
              This is a no-money game. Your prediction can be updated until the market closes.
            </p>
          </form>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-600">
          Recent Predictions
        </h2>
        {predictions.length === 0 ? (
          <div className="rounded-xl bg-white p-5 ring-1 ring-slate-200">
            <p className="text-sm text-slate-700">No predictions yet.</p>
          </div>
        ) : (
          <ul className="space-y-3">
            {predictions.map((p) => (
              <li
                key={p.id}
                className="rounded-xl bg-white p-5 ring-1 ring-slate-200"
              >
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="text-sm font-semibold text-slate-900">
                    {p.user.name ?? p.user.username ?? "Someone"}
                  </span>
                  <span className="text-xs text-slate-500">
                    {p.createdAt.toLocaleString()}
                  </span>
                </div>
                <p className="mt-2 text-sm text-slate-700">
                  Predicted{" "}
                  <span className="font-semibold text-slate-900">
                    {p.option.label}
                  </span>{" "}
                  at{" "}
                  <span className="font-semibold text-slate-900">
                    {Math.round(p.probability * 100)}%
                  </span>
                  .
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}