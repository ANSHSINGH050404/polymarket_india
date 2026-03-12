"use client";

import { useSession } from "next-auth/react";

export function SessionDebug() {
  const { data } = useSession();
  return (
    <pre className="overflow-x-auto rounded-lg bg-slate-950 p-4 text-xs text-slate-50">
      {JSON.stringify(data, null, 2)}
    </pre>
  );
}

