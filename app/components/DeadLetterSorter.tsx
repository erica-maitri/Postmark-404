"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { suggestRoute } from "@/lib/suggestRoute";

interface Pigeonhole {
  id: string;
  boxCode: string;
  label: string;
  href: string;
}

const PIGEONHOLES: Pigeonhole[] = [
  { id: "home", boxCode: "01", label: "Home", href: "/" },
  { id: "about", boxCode: "02", label: "About", href: "/about" },
  { id: "projects", boxCode: "03", label: "Projects", href: "/projects" },
];

const SECRET_CLICKS_REQUIRED = 5;
const NAVIGATE_DELAY_MS = 900;

interface DeadLetterSorterProps {
  serverPath: string | null;
}

/**
 * Interactive "Postmark 404 — The Pocket Post Office" sorting counter.
 * Supports dragging the cream envelope into a pigeonhole or selecting one via
 * Tab + Enter/Space, stamps with a wax seal, slides the envelope into the slot,
 * announces via aria-live, and navigates after 900ms.
 */
export function DeadLetterSorter({ serverPath }: DeadLetterSorterProps) {
  const router = useRouter();
  const pathname = usePathname();
  const displayPath =
    pathname && pathname !== "/_not-found" ? pathname : (serverPath ?? "/");
  const suggestedRoute = suggestRoute(displayPath);

  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [slideOffset, setSlideOffset] = useState<{ x: number; y: number } | null>(
    null
  );
  const [isDragging, setIsDragging] = useState(false);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [stampedTarget, setStampedTarget] = useState<Pigeonhole | null>(null);
  const [postmarkClicks, setPostmarkClicks] = useState(0);

  const secretUnlocked = postmarkClicks >= SECRET_CLICKS_REQUIRED;

  const dragOriginRef = useRef<{ x: number; y: number } | null>(null);
  const envelopeRef = useRef<HTMLDivElement | null>(null);
  const pigeonholeRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const navTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const slideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (navTimerRef.current) clearTimeout(navTimerRef.current);
      if (slideTimerRef.current) clearTimeout(slideTimerRef.current);
    };
  }, []);

  const sortIntoPigeonhole = useCallback(
    (hole: Pigeonhole) => {
      if (stampedTarget) return;

      const prefersReducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      setIsDragging(false);
      setHoveredId(null);
      setDragOffset({ x: 0, y: 0 });
      setStampedTarget(hole);

      if (!prefersReducedMotion) {
        const envelopeEl = envelopeRef.current;
        const targetEl = pigeonholeRefs.current[hole.id];
        if (envelopeEl && targetEl) {
          const envRect = envelopeEl.getBoundingClientRect();
          const boxRect = targetEl.getBoundingClientRect();
          const dx =
            boxRect.left +
            boxRect.width / 2 -
            (envRect.left + envRect.width / 2);
          const dy =
            boxRect.top +
            boxRect.height / 2 -
            (envRect.top + envRect.height / 2);

          slideTimerRef.current = setTimeout(() => {
            setSlideOffset({ x: dx, y: dy });
          }, 260);
        }
      }

      navTimerRef.current = setTimeout(() => {
        router.push(hole.href);
      }, NAVIGATE_DELAY_MS);
    },
    [router, stampedTarget]
  );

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

  function handlePostmarkClick() {
    if (secretUnlocked) return;
    setPostmarkClicks((count) => count + 1);
  }

  const envelopeStyle = isDragging
    ? {
        transform: `translate3d(${dragOffset.x}px, ${dragOffset.y}px, 0) rotate(1deg) scale(1.02)`,
        animation: "none",
      }
    : slideOffset
      ? {
          transform: `translate3d(${slideOffset.x}px, ${slideOffset.y}px, 0) scale(0.32)`,
          opacity: 0,
        }
      : undefined;

  return (
    <section
      className="post-office"
      aria-labelledby="pocket-post-office-heading"
    >
      <header className="office-header">
        <div>
          <span className="office-kicker">
            Postmark 404 · The Pocket Post Office
          </span>
          <h1 id="pocket-post-office-heading" className="office-title">
            Return to sender: this address doesn&apos;t exist.
          </h1>
          <p className="office-subtitle">
            This page may have moved, been misaddressed, or never existed in our
            ledger.
          </p>
        </div>

        {/* Decorative element #1: handwritten sticky note */}
        <aside className="sticky-note" aria-label="Clerk's note">
          <span className="sticky-note-pin" aria-hidden="true" />
          <p className="sticky-note-text">
            {suggestedRoute ? (
              <>
                Did you mean{" "}
                <Link href={suggestedRoute} className="sticky-note-link">
                  {suggestedRoute}
                </Link>
                ?
              </>
            ) : (
              "Couldn't read the handwriting. Try a pigeonhole below."
            )}
          </p>
        </aside>
      </header>

      <div className="home-cta-row">
        <Link href="/" className="take-me-home-btn">
          Take me home
        </Link>
      </div>

      {/* Behind the counter: 3 labelled pigeonholes in a row */}
      <div className="pigeonhole-rack" aria-label="Pigeonhole sorting slots">
        <p className="rack-label" id="pigeonhole-rack-label">
          Behind the counter · Drag envelope or press Tab + Enter/Space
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
                <span className="pigeonhole-box-id">Slot {hole.boxCode}</span>
                <span className="pigeonhole-name">{hole.label}</span>
                <span className="pigeonhole-route">{hole.href}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Apricot counter across the bottom with centered cream envelope */}
      <div className="apricot-counter">
        {secretUnlocked && (
          <div className="stamp-confetti" aria-hidden="true">
            <span className="confetti-stamp c1">404</span>
            <span className="confetti-stamp c2">1ST</span>
            <span className="confetti-stamp c3">POST</span>
            <span className="confetti-stamp c4">404</span>
            <span className="confetti-stamp c5">AIR</span>
            <span className="confetti-stamp c6">VIP</span>
          </div>
        )}

        <p
          className="counter-status"
          role="status"
          aria-live="polite"
          aria-atomic="true"
        >
          {stampedTarget
            ? `Letter sorted into ${stampedTarget.label}. Delivering you now.`
            : "Apricot counter · Drag the envelope into a pigeonhole above, or select a slot with Tab + Enter."}
        </p>

        <div
          ref={envelopeRef}
          className={[
            "cream-envelope",
            isDragging ? "is-dragging" : "",
            stampedTarget ? "is-stamped" : "",
            slideOffset ? "is-sliding" : "",
          ]
            .filter(Boolean)
            .join(" ")}
          style={envelopeStyle}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerCancel}
        >
          {/* Decorative element #2: scalloped stamp edge badge */}
          <div className="envelope-top-row">
            {/* Decorative element #3: dotted-border postmark circle reading "404" (click 5x secret) */}
            <button
              type="button"
              className={[
                "postmark-circle",
                secretUnlocked ? "is-upgraded" : "",
              ]
                .filter(Boolean)
                .join(" ")}
              onClick={handlePostmarkClick}
              aria-label={
                secretUnlocked
                  ? "Postmark 404 — First class secret unlocked"
                  : `Postmark 404 (${postmarkClicks} of ${SECRET_CLICKS_REQUIRED})`
              }
            >
              <span className="postmark-code">404</span>
              <span className="postmark-sub">POST</span>
            </button>

            <div className="scalloped-stamp" aria-hidden="true">
              <div className="scalloped-stamp-inner">
                <span>{secretUnlocked ? "1ST" : "404"}</span>
                <span>{secretUnlocked ? "CLASS" : "MAIL"}</span>
              </div>
            </div>
          </div>

          <div className="address-block">
            <p className="pencil-address">
              <span className="pencil-prefix">To:</span>{" "}
              <span className="pencil-path">{displayPath}</span>
            </p>
          </div>

          {secretUnlocked && (
            <p className="secret-note" role="status">
              You found the postmaster&apos;s secret. Your letter has been
              upgraded to first class.
            </p>
          )}

          {/* Decorative element #4: wax-seal stamp on sort */}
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
    </section>
  );
}
