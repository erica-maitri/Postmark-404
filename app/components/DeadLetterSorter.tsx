"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { suggestRoute } from "@/lib/suggestRoute";

interface Pigeonhole {
  id: string;
  boxCode: string;
  label: string;
  href: string;
}

const PIGEONHOLES: Pigeonhole[] = [
  { id: "home", boxCode: "Box 01", label: "Home", href: "/" },
  { id: "about", boxCode: "Box 02", label: "About", href: "/about" },
  { id: "projects", boxCode: "Box 03", label: "Projects", href: "/projects" },
];

interface DeadLetterSorterProps {
  serverPath: string | null;
}

/**
 * Interactive "Dead Letter Sorter" desk for The Pocket Post Office 404 page.
 * Supports full keyboard operation (Tab + Enter/Space on pigeonhole buttons),
 * pointer drag-and-drop onto pigeonholes, live-region sorting announcements,
 * and a prefers-reduced-motion fallback with no animation.
 */
export function DeadLetterSorter({ serverPath }: DeadLetterSorterProps) {
  const router = useRouter();
  const pathname = usePathname();
  const displayPath =
    pathname && pathname !== "/_not-found" ? pathname : (serverPath ?? "/");
  const suggestedRoute = suggestRoute(displayPath);

  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [stampedTarget, setStampedTarget] = useState<Pigeonhole | null>(null);

  const dragOriginRef = useRef<{ x: number; y: number } | null>(null);
  const pigeonholeRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const navTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (navTimerRef.current) {
        clearTimeout(navTimerRef.current);
      }
    };
  }, []);

  function findHitPigeonhole(clientX: number, clientY: number): Pigeonhole | null {
    for (const hole of PIGEONHOLES) {
      const el = pigeonholeRefs.current[hole.id];
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      if (
        clientX >= rect.left &&
        clientX <= rect.right &&
        clientY >= rect.top &&
        clientY <= rect.bottom
      ) {
        return hole;
      }
    }
    return null;
  }

  function sortIntoPigeonhole(hole: Pigeonhole) {
    if (stampedTarget) return;
    setIsDragging(false);
    setHoveredId(null);
    setDragOffset({ x: 0, y: 0 });
    setStampedTarget(hole);

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    navTimerRef.current = setTimeout(
      () => {
        router.push(hole.href);
      },
      prefersReducedMotion ? 250 : 650
    );
  }

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (stampedTarget || event.button !== 0) return;
    if (event.target instanceof Element && event.target.closest("a, button")) {
      return;
    }
    event.currentTarget.setPointerCapture(event.pointerId);
    dragOriginRef.current = { x: event.clientX, y: event.clientY };
    setIsDragging(true);
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (!isDragging || !dragOriginRef.current) return;
    setDragOffset({
      x: event.clientX - dragOriginRef.current.x,
      y: event.clientY - dragOriginRef.current.y,
    });
    const hit = findHitPigeonhole(event.clientX, event.clientY);
    setHoveredId(hit ? hit.id : null);
  }

  function handlePointerUp(event: React.PointerEvent<HTMLDivElement>) {
    if (!isDragging) return;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    const hit = findHitPigeonhole(event.clientX, event.clientY);
    dragOriginRef.current = null;
    if (hit) {
      sortIntoPigeonhole(hit);
    } else {
      setIsDragging(false);
      setHoveredId(null);
      setDragOffset({ x: 0, y: 0 });
    }
  }

  function handlePointerCancel() {
    dragOriginRef.current = null;
    setIsDragging(false);
    setHoveredId(null);
    setDragOffset({ x: 0, y: 0 });
  }

  const letterTransform = isDragging
    ? `translate3d(${dragOffset.x}px, ${dragOffset.y}px, 0) rotate(1deg) scale(1.02)`
    : undefined;

  return (
    <section
      className="post-office"
      aria-labelledby="pocket-post-office-heading"
    >
      <header className="office-header">
        <div>
          <h1 id="pocket-post-office-heading" className="office-title">
            The Pocket Post Office
          </h1>
          <p className="office-subtitle">
            Clerk on duty: a dead letter just landed on the counter. Drag it
            into a pigeonhole—or use Tab and Enter/Space on a box—to stamp and
            deliver it.
          </p>
        </div>

        <div className="scalloped-stamp" aria-label="HTTP 404 Dead Letter">
          <div className="scalloped-stamp-inner">
            <span className="scalloped-stamp-code">404</span>
            <span className="scalloped-stamp-label">Dead Letter</span>
          </div>
        </div>
      </header>

      <div className="pigeonhole-rack" aria-label="Sorting pigeonholes">
        <p className="rack-label" id="pigeonhole-rack-label">
          Pigeonholes · Tab + Enter/Space or drop letter
        </p>
        <div
          className="pigeonholes-grid"
          role="group"
          aria-labelledby="pigeonhole-rack-label"
        >
          {PIGEONHOLES.map((hole) => {
            const isTarget = hoveredId === hole.id;
            const isStamped = stampedTarget?.id === hole.id;
            return (
              <button
                key={hole.id}
                ref={(el) => {
                  pigeonholeRefs.current[hole.id] = el;
                }}
                type="button"
                aria-disabled={Boolean(stampedTarget)}
                aria-label={`Sort letter into ${hole.label} (${hole.href})`}
                onClick={() => sortIntoPigeonhole(hole)}
                className={[
                  "pigeonhole",
                  isTarget ? "is-drop-target" : "",
                  isStamped ? "is-stamped" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                <span className="pigeonhole-box-id">{hole.boxCode}</span>
                <span className="pigeonhole-name">{hole.label}</span>
                <span className="pigeonhole-route">{hole.href}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="apricot-counter">
        <p
          className="counter-hint"
          role="status"
          aria-live="polite"
          aria-atomic="true"
        >
          {stampedTarget
            ? `Letter sorted into ${stampedTarget.label}`
            : "Drag the parcel letter up into a pigeonhole, or select a pigeonhole with Tab and Enter."}
        </p>

        <div
          className={[
            "dead-letter",
            isDragging ? "is-dragging" : "",
            stampedTarget ? "is-stamped" : "",
          ]
            .filter(Boolean)
            .join(" ")}
          style={
            letterTransform
              ? { transform: letterTransform, animation: "none" }
              : undefined
          }
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerCancel}
        >
          <div className="letter-top-row">
            <div className="postmark-ring" aria-hidden="true">
              <span>Pocket</span>
              <span>Post</span>
              <span>404</span>
            </div>

            <div className="letter-stamp" aria-hidden="true">
              <div className="letter-stamp-frame">
                <div>404</div>
                <div>RETURN</div>
              </div>
            </div>
          </div>

          <div className="address-block">
            <span className="address-label">Addressed in pencil to</span>
            <code className="pencil-address">{displayPath}</code>
            <p className="clerk-note">
              {suggestedRoute ? (
                <>
                  Clerk&apos;s note: Did you mean{" "}
                  <Link href={suggestedRoute} className="clerk-note-link">
                    {suggestedRoute}
                  </Link>
                  ?
                </>
              ) : (
                "Clerk's note: Couldn't read the handwriting — sort it into a pigeonhole above."
              )}
            </p>
          </div>

          {stampedTarget && (
            <div className="wax-seal" aria-hidden="true">
              <div className="wax-seal-core">
                <span className="wax-seal-title">Sorted</span>
                <span className="wax-seal-dest">{stampedTarget.label}</span>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="home-cta-row">
        <Link href="/" className="take-me-home-btn">
          Take me home
        </Link>
      </div>
    </section>
  );
}
