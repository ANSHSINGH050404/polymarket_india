"use client";

import { signIn, signOut, useSession } from "next-auth/react";

export function AuthButton() {
  const { data, status } = useSession();

  const base =
    "rounded-md px-3 py-2 text-sm font-medium ring-1 ring-inset transition";

  if (status === "loading") {
    return (
      <button
        className={`${base} cursor-not-allowed bg-white text-slate-600 ring-slate-200`}
        disabled
        type="button"
      >
        Loading...
      </button>
    );
  }

  if (data?.user) {
    return (
      <button
        className={`${base} bg-white text-slate-800 ring-slate-200 hover:bg-slate-50`}
        onClick={() => signOut()}
        type="button"
      >
        Sign out
      </button>
    );
  }

  return (
    <button
      className={`${base} bg-slate-900 text-white ring-slate-900 hover:bg-slate-800`}
      onClick={() => signIn("google")}
      type="button"
    >
      Sign in
    </button>
  );
}

