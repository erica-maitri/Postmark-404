import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Projects | Postmark 404",
};

export default function ProjectsPage() {
  return (
    <div className="counter-page">
      <section className="counter-card">
        <span className="eyebrow">Delivered · Slot 03 · /projects</span>
        <h1>Projects Ledger</h1>
        <p>
          All active parcels and builds live here. Try visiting any unknown
          sub-path such as <code>/projects/missing-item</code> to send a dead
          letter back to the sorting counter.
        </p>
        <p className="handwritten-note">
          Filed neatly into Slot 03 — Projects.
        </p>
        <ul className="link-list">
          <li>
            <Link href="/" className="button-link">
              Back to Front Counter
            </Link>
          </li>
          <li>
            <Link href="/contact" className="button-link">
              Contact Desk
            </Link>
          </li>
        </ul>
      </section>
    </div>
  );
}
