import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Projects | Postmark 404",
};

export default function ProjectsPage() {
  return (
    <section className="card">
      <span className="eyebrow">Delivered · /projects</span>
      <h1>Projects</h1>
      <p>
        Placeholder projects directory. Any sub-route not explicitly defined
        here (for example, <code>/projects/missing-item</code>) returns HTTP
        404.
      </p>
      <Link href="/" className="button-link">
        Back to home
      </Link>
    </section>
  );
}
