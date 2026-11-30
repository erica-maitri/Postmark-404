import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Contact | Postmark 404",
};

export default function ContactPage() {
  return (
    <section className="card">
      <span className="eyebrow">Delivered · /contact</span>
      <h1>Contact</h1>
      <p>
        Simple stub contact section linked from the home page and 404 fallback
        navigation.
      </p>
      <Link href="/" className="button-link">
        Back to home
      </Link>
    </section>
  );
}
