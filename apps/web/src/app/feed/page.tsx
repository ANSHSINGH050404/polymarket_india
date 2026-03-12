import Link from "next/link";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { followUser, unfollowUser } from "@/app/feed/actions";

export const dynamic = "force-dynamic";

export default async function FeedPage() {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) redirect("/");

  const following = await prisma.follow.findMany({
    where: { followerId: userId },
    select: { followingId: true },
    orderBy: { createdAt: "desc" }
  });

  const followingIds = following.map((f) => f.followingId);
  const followingSet = new Set(followingIds);

  const feedUserIds = [userId, ...followingIds];

  const predictions = await prisma.prediction.findMany({
    where: { userId: { in: feedUserIds } },
    include: {
      user: { select: { id: true, name: true, username: true, image: true } },
      market: { select: { slug: true, title: true } },
      option: { select: { label: true } }
    },
    orderBy: { createdAt: "desc" },
    take: 50
  });

  const suggestedUsers = await prisma.user.findMany({
    where: { id: { not: userId } },
    select: { id: true, name: true, username: true, image: true, createdAt: true },
    orderBy: { createdAt: "desc" },
    take: 8
  });

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-10 p-6">
      <header className="flex items-start justify-between gap-6">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">Feed</h1>
          <p className="text-sm text-slate-600">
            Predictions from you and people you follow.
          </p>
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

      <div className="grid gap-10 lg:grid-cols-[1fr_320px]">
        <section className="space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-600">
            Latest
          </h2>

          {predictions.length === 0 ? (
            <div className="rounded-xl bg-white p-5 ring-1 ring-slate-200">
              <p className="text-sm text-slate-700">
                Your feed is empty. Follow someone to start seeing their
                predictions here.
              </p>
            </div>
          ) : (
            <ul className="space-y-3">
              {predictions.map((p) => (
                <li key={p.id} className="rounded-xl bg-white p-5 ring-1 ring-slate-200">
                  <div className="flex items-start justify-between gap-6">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="truncate text-sm font-semibold text-slate-900">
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
                        </span>{" "}
                        on{" "}
                        <Link
                          href={`/markets/${p.market.slug}`}
                          className="font-semibold text-slate-900 underline decoration-slate-300 underline-offset-4 hover:decoration-slate-500"
                        >
                          {p.market.title}
                        </Link>
                        .
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <aside className="space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-600">
            Suggested
          </h2>

          <div className="space-y-2 rounded-xl bg-white p-4 ring-1 ring-slate-200">
            {suggestedUsers.length === 0 ? (
              <p className="text-sm text-slate-700">No users yet.</p>
            ) : (
              <ul className="space-y-2">
                {suggestedUsers.map((u) => {
                  const isFollowing = followingSet.has(u.id);
                  return (
                    <li key={u.id} className="flex items-center justify-between gap-4">
                      <div className="min-w-0">
                        <div className="truncate text-sm font-medium text-slate-900">
                          {u.name ?? u.username ?? "User"}
                        </div>
                        {u.username ? (
                          <div className="truncate text-xs text-slate-500">
                            @{u.username}
                          </div>
                        ) : null}
                      </div>

                      {isFollowing ? (
                        <form action={unfollowUser}>
                          <input type="hidden" name="followingId" value={u.id} />
                          <button
                            type="submit"
                            className="rounded-md bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 ring-1 ring-inset ring-slate-200 hover:bg-slate-50"
                          >
                            Following
                          </button>
                        </form>
                      ) : (
                        <form action={followUser}>
                          <input type="hidden" name="followingId" value={u.id} />
                          <button
                            type="submit"
                            className="rounded-md bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white ring-1 ring-inset ring-slate-900 hover:bg-slate-800"
                          >
                            Follow
                          </button>
                        </form>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </aside>
      </div>
    </main>
  );
}

