import Link from "next/link";

const sections = [
  { href: "/about", label: "About" },
  { href: "/projects", label: "Projects" },
  { href: "/contact", label: "Contact" },
];

export default function HomePage() {
  return (
    <div className="counter-page">
      <section className="counter-card">
        <span className="eyebrow">Postmark 404 · Front Counter</span>
        <h1>Welcome to The Pocket Post Office.</h1>
        <p>
          Every valid counter route is stamped and delivered with HTTP 200.
          Send a misaddressed parcel to any unknown URL and our dead-letter
          sorter catches it with a real HTTP 404.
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

        <p className="handwritten-note">
          Clerk&apos;s window is open — pick a section or test a lost letter
          below.
        </p>
      </section>

      <section className="counter-apricot-deck" aria-label="Test dead letters">
        <p className="dispatch-tray-title">
          Dispatch a test dead letter (returns HTTP 404)
        </p>
        <div className="dispatch-tray-links">
          <Link href="/projcts" className="dispatch-pill">
            <span>Typo match:</span>
            <code>/projcts</code>
          </Link>
          <Link href="/hello/nothing-here" className="dispatch-pill">
            <span>Lost route:</span>
            <code>/hello/nothing-here</code>
          </Link>
          <Link href="/deep/nested/missing-route" className="dispatch-pill">
            <span>Nested route:</span>
            <code>/deep/nested/missing-route</code>
          </Link>
        </div>
      </section>
    </div>
  );
}
