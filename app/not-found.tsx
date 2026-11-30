import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { RequestedPath } from "./components/RequestedPath";

export const metadata: Metadata = {
  title: "404 — Page Not Found | Postmark 404",
  description: "The requested route could not be found.",
};

export default async function NotFound() {
  const headersList = await headers();
  const requestedPath = headersList.get("x-requested-path");

  return (
    <section className="card" aria-labelledby="not-found-heading">
      <span className="eyebrow">HTTP 404 · Return to Sender</span>
      <h1 id="not-found-heading">Page not found</h1>
      <p>
        We could not deliver this request because no route matches the path
        below.
      </p>

      <div className="path-box">
        Requested path
        <RequestedPath serverPath={requestedPath} />
      </div>

      <ul className="link-list">
        <li>
          <Link href="/" className="button-link primary">
            Return home
          </Link>
        </li>
        <li>
          <Link href="/about" className="button-link">
            About
          </Link>
        </li>
        <li>
          <Link href="/projects" className="button-link">
            Projects
          </Link>
        </li>
        <li>
          <Link href="/contact" className="button-link">
            Contact
          </Link>
        </li>
      </ul>
    </section>
  );
}
