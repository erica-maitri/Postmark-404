import Link from "next/link";

const sections = [
  { href: "/about", label: "About" },
  { href: "/projects", label: "Projects" },
  { href: "/contact", label: "Contact" },
];

export default function HomePage() {
  return (
    <section className="card">
      <span className="eyebrow">Postmark 404</span>
      <h1>Custom 404 routing in Next.js App Router</h1>
      <p>
        This minimal app serves real routes with HTTP 200 and handles any
        unmatched path—including deeply nested URLs—with a custom{" "}
        <code>app/not-found.tsx</code> page returning a true HTTP 404 status.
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
    </section>
  );
}
