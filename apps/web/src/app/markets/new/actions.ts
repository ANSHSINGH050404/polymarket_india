"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/slug";

function getString(formData: FormData, key: string) {
  const value = formData.get(key);
  if (typeof value !== "string") return "";
  return value.trim();
}

function parseOptions(raw: string) {
  const options = raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  if (options.length === 0) return ["YES", "NO"];

  const unique = Array.from(new Set(options));
  return unique.slice(0, 10);
}

export async function createMarket(formData: FormData) {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) throw new Error("Not authenticated");

  const title = getString(formData, "title");
  const description = getString(formData, "description");
  const closesAtRaw = getString(formData, "closesAt");
  const optionLabels = parseOptions(getString(formData, "options"));

  if (!title) throw new Error("Title is required");
  if (optionLabels.length < 2) throw new Error("At least 2 options required");

  const closesAt = closesAtRaw ? new Date(closesAtRaw) : null;
  if (closesAt && Number.isNaN(closesAt.getTime())) {
    throw new Error("Invalid closesAt");
  }

  const base = slugify(title);
  const reservedSlugs = new Set(["new"]);
  let slug = reservedSlugs.has(base) ? `${base}-market` : base;

  for (let attempt = 0; attempt < 5; attempt++) {
    const existing = await prisma.market.findUnique({
      where: { slug },
      select: { id: true }
    });
    if (!existing) break;
    slug = `${base}-${Math.random().toString(36).slice(2, 8)}`;
  }

  const stillExists = await prisma.market.findUnique({
    where: { slug },
    select: { id: true }
  });
  if (stillExists) throw new Error("Could not generate unique slug");

  const market = await prisma.market.create({
    data: {
      slug,
      title,
      description: description || null,
      closesAt,
      createdById: userId,
      options: {
        create: optionLabels.map((label, index) => ({ label, order: index }))
      }
    },
    select: { slug: true }
  });

  revalidatePath("/markets");
  redirect(`/markets/${market.slug}`);
}