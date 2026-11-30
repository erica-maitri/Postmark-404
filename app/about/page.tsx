import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "About | Postmark 404",
};

export default function AboutPage() {
  return (
    <div className="counter-page">
      <section className="counter-card">
        <span className="eyebrow">Delivered · Slot 02 · /about</span>
        <h1>About The Pocket Post Office</h1>
        <p>
          Postmark 404 turns dead-end routes into a small, tactile sorting desk.
          Valid routes return HTTP 200 immediately, while every unknown path
          lands on the apricot counter as a real HTTP 404.
        </p>
        <p className="handwritten-note">
          Stamped, logged, and delivered cleanly to About.
        </p>
        <ul className="link-list">
          <li>
            <Link href="/" className="button-link">
              Back to Front Counter
            </Link>
          </li>
          <li>
            <Link href="/projects" className="button-link">
              Visit Projects
            </Link>
          </li>
        </ul>
      </section>
    </div>
  );
}
