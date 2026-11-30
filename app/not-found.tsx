import type { Metadata } from "next";
import { headers } from "next/headers";
import { DeadLetterSorter } from "./components/DeadLetterSorter";

export const metadata: Metadata = {
  title: "Postmark 404 — The Pocket Post Office",
  description:
    "Return to sender: sort an undeliverable URL at The Pocket Post Office.",
};

export default async function NotFound() {
  const headersList = await headers();
  const requestedPath = headersList.get("x-requested-path");

  return <DeadLetterSorter serverPath={requestedPath} />;
}
