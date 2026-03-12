"use server";

import { Prisma } from "@prisma/client";
import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

function getFollowingId(formData: FormData) {
  const followingId = formData.get("followingId");
  if (typeof followingId !== "string" || !followingId) {
    throw new Error("followingId is required");
  }
  return followingId;
}

export async function followUser(formData: FormData) {
  const session = await getServerSession(authOptions);
  const followerId = session?.user?.id;
  if (!followerId) throw new Error("Not authenticated");

  const followingId = getFollowingId(formData);
  if (followingId === followerId) return;

  await prisma.follow.upsert({
    where: { followerId_followingId: { followerId, followingId } },
    update: {},
    create: { followerId, followingId }
  });

  revalidatePath("/feed");
}

export async function unfollowUser(formData: FormData) {
  const session = await getServerSession(authOptions);
  const followerId = session?.user?.id;
  if (!followerId) throw new Error("Not authenticated");

  const followingId = getFollowingId(formData);
  if (followingId === followerId) return;

  try {
    await prisma.follow.delete({
      where: { followerId_followingId: { followerId, followingId } }
    });
  } catch (err) {
    // Ignore "record not found" races / double submits.
    if (
      err instanceof Prisma.PrismaClientKnownRequestError &&
      err.code === "P2025"
    ) {
      return;
    }
    throw err;
  }

  revalidatePath("/feed");
}

