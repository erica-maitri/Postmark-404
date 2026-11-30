"use client";

import { usePathname } from "next/navigation";

interface RequestedPathProps {
  serverPath: string | null;
}

/**
 * Displays the requested pathname using the server-forwarded path on initial
 * SSR and the live client pathname during client-side navigations.
 */
export function RequestedPath({ serverPath }: RequestedPathProps) {
  const pathname = usePathname();
  const displayPath =
    pathname && pathname !== "/_not-found" ? pathname : (serverPath ?? "/");

  return <code className="path-value">{displayPath}</code>;
}
