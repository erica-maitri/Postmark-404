import Link from "next/link";

const sections = [
  { href: "/about", label: "About" },
  { href: "/projects", label: "Projects" },
  { href: "/contact", label: "Contact" },
];

export default function HomePage() {
  return (
    <section className="card">
      <span className="eyebrow">The Pocket Post Office · Front Counter</span>
      <h1>Every lost route lands on the sorting counter.</h1>
      <p>
        Real sections resolve with HTTP 200. Visit any unknown path and the
        Dead Letter Sorter catches it with a real HTTP 404, reads the missing
        address in pencil, and lets the clerk on duty route it back to safety.
      </p>

      <ul className="link-list">
        {sections.map((section) => (
          <li key={section.href}>
            <Link href={section.href} className="button-link">
              {section.label}
            </Link>
          </li>
        ))}
      </ul>

      <div className="dispatch-tray">
        <p className="dispatch-tray-title">
          Test the Dead Letter Sorter (returns real HTTP 404)
        </p>
        <div className="dispatch-tray-links">
          <Link href="/projcts" className="dispatch-pill">
            <span>Typo suggestion:</span>
            <code>/projcts</code>
          </Link>
          <Link href="/deep/nested/missing-route" className="dispatch-pill">
            <span>Deep lost route:</span>
            <code>/deep/nested/missing-route</code>
          </Link>
        </div>
      </div>
    </section>
  );
}
