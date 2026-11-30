import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "About | Postmark 404",
};

export default function AboutPage() {
  return (
    <section className="card">
      <span className="eyebrow">Delivered · /about</span>
      <h1>About</h1>
      <p>
        A stub section demonstrating that valid App Router pages resolve
        normally with HTTP 200 while unknown paths fall through to the custom
        404 handler.
      </p>
      <Link href="/" className="button-link">
        Back to home
      </Link>
    </section>
  );
}
