import type { Metadata } from "next";
import { headers } from "next/headers";
import { DeadLetterSorter } from "./components/DeadLetterSorter";

export const metadata: Metadata = {
  title: "404 — The Pocket Post Office",
  description:
    "Dead Letter Sorter: route an undeliverable URL into Home, About, or Projects.",
};

export default async function NotFound() {
  const headersList = await headers();
  const requestedPath = headersList.get("x-requested-path");

  return <DeadLetterSorter serverPath={requestedPath} />;
}
