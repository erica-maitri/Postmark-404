import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Contact | Postmark 404",
};

export default function ContactPage() {
  return (
    <div className="counter-page">
      <section className="counter-card">
        <span className="eyebrow">Delivered · /contact</span>
        <h1>Contact Window</h1>
        <p>
          Need to reach the postmaster? This counter stub resolves with HTTP
          200 and shares the same parcel-paper stationery as the sorting desk.
        </p>
        <p className="handwritten-note">
          Postmaster&apos;s window is open for inquiries.
        </p>
        <ul className="link-list">
          <li>
            <Link href="/" className="button-link">
              Back to Front Counter
            </Link>
          </li>
          <li>
            <Link href="/about" className="button-link">
              About
            </Link>
          </li>
        </ul>
      </section>
    </div>
  );
}
