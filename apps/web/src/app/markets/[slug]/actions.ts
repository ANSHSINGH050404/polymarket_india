"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

function requiredString(formData: FormData, key: string) {
  const value = formData.get(key);
  if (typeof value !== "string" || !value.trim()) {
    throw new Error(`${key} is required`);
  }
  return value.trim();
}

export async function placePrediction(formData: FormData) {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) throw new Error("Not authenticated");

  const marketId = requiredString(formData, "marketId");
  const slug = requiredString(formData, "slug");
  const optionId = requiredString(formData, "optionId");
  const probabilityRaw = requiredString(formData, "probability");

  const probabilityPercent = Number(probabilityRaw);
  if (!Number.isFinite(probabilityPercent)) throw new Error("Invalid probability");

  const probability = Math.max(0, Math.min(1, probabilityPercent / 100));

  const market = await prisma.market.findUnique({
    where: { id: marketId },
    select: { id: true, status: true, closesAt: true }
  });
  if (!market) throw new Error("Market not found");

  if (market.status !== "OPEN") throw new Error("Market is not open");
  if (market.closesAt && market.closesAt <= new Date()) {
    throw new Error("Market is closed");
  }

  const option = await prisma.marketOption.findUnique({
    where: { id: optionId },
    select: { marketId: true }
  });
  if (!option || option.marketId !== marketId) {
    throw new Error("Invalid option");
  }

  await prisma.prediction.upsert({
    where: { userId_marketId: { userId, marketId } },
    update: { optionId, probability },
    create: { userId, marketId, optionId, probability }
  });

  revalidatePath("/feed");
  revalidatePath(`/markets/${slug}`);
  redirect(`/markets/${slug}`);
}