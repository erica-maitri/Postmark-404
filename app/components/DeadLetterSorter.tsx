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
  { id: "home", boxCode: "Box 01", label: "Home", href: "/" },
  { id: "about", boxCode: "Box 02", label: "About", href: "/about" },
  { id: "projects", boxCode: "Box 03", label: "Projects", href: "/projects" },
];

const SORT_EMOJIS = ["✉️", "📮", "✨", "💌"];
const SECRET_CLICKS_REQUIRED = 5;

function getAudioContext(ref: React.MutableRefObject<AudioContext | null>) {
  if (typeof window === "undefined") return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return null;
  if (ref.current && ref.current.state === "closed") {
    ref.current = null;
  }
  if (!ref.current) {
    ref.current = new AudioCtx();
  }
  if (ref.current.state === "suspended") {
    void ref.current.resume().catch(() => {});
  }
  return ref.current;
}

function playStampSound(ctx: AudioContext | null) {
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(62, now + 0.09);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.11);
  } catch {
    // Ignore audio errors on restricted devices
  }
}

function playTapSound(ctx: AudioContext | null) {
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(260, now + 0.045);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.055);
  } catch {
    // Ignore audio errors on restricted devices
  }
}

function playSecretChime(ctx: AudioContext | null) {
  if (!ctx) return;
  try {
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((freq, idx) => {
      const start = ctx.currentTime + idx * 0.08;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.11, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.23);
    });
  } catch {
    // Ignore audio errors on restricted devices
  }
}

interface DeadLetterSorterProps {
  serverPath: string | null;
}

/**
 * Interactive "Dead Letter Sorter" desk for The Pocket Post Office 404 page.
 * Supports full keyboard operation (Tab + Enter/Space on pigeonhole buttons,
 * plus 1/2/3 shortcuts), pointer drag-and-drop onto pigeonholes, muteable
 * click-triggered Web Audio sounds, emoji sort animations, a 5-click postmark
 * secret, live-region sorting announcements, and reduced-motion fallback.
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
  const [isMuted, setIsMuted] = useState(false);
  const [postmarkClicks, setPostmarkClicks] = useState(0);

  const dragOriginRef = useRef<{ x: number; y: number } | null>(null);
  const pigeonholeRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const navTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const secretUnlocked = postmarkClicks >= SECRET_CLICKS_REQUIRED;

  const sortIntoPigeonhole = useCallback(
    (hole: Pigeonhole) => {
      if (stampedTarget) return;
      setIsDragging(false);
      setHoveredId(null);
      setDragOffset({ x: 0, y: 0 });
      setStampedTarget(hole);

      if (!isMuted) {
        playStampSound(getAudioContext(audioCtxRef));
      }

      const prefersReducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      navTimerRef.current = setTimeout(
        () => {
          router.push(hole.href);
        },
        prefersReducedMotion ? 250 : 750
      );
    },
    [isMuted, router, stampedTarget]
  );

  useEffect(() => {
    return () => {
      if (navTimerRef.current) {
        clearTimeout(navTimerRef.current);
      }
      const ctx = audioCtxRef.current;
      audioCtxRef.current = null;
      if (ctx && ctx.state !== "closed") {
        void ctx.close().catch(() => {});
      }
    };
  }, []);

  useEffect(() => {
    function handleKeyShortcut(event: KeyboardEvent) {
      if (
        stampedTarget ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        event.shiftKey
      ) {
        return;
      }
      const target = event.target;
      if (
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        (target instanceof HTMLElement && target.isContentEditable)
      ) {
        return;
      }
      const index = Number(event.key) - 1;
      if (index >= 0 && index < PIGEONHOLES.length) {
        sortIntoPigeonhole(PIGEONHOLES[index]);
      }
    }

    window.addEventListener("keydown", handleKeyShortcut);
    return () => window.removeEventListener("keydown", handleKeyShortcut);
  }, [sortIntoPigeonhole, stampedTarget]);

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
    setPostmarkClicks((prev) => {
      const nextClicks = prev + 1;
      if (!isMuted) {
        const ctx = getAudioContext(audioCtxRef);
        if (nextClicks === SECRET_CLICKS_REQUIRED) {
          playSecretChime(ctx);
        } else {
          playTapSound(ctx);
        }
      }
      return nextClicks;
    });
  }

  function handleToggleMute() {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (!nextMuted) {
      playTapSound(getAudioContext(audioCtxRef));
    }
  }

  const letterTransform = isDragging
    ? `translate3d(${dragOffset.x}px, ${dragOffset.y}px, 0) rotate(1deg) scale(1.02)`
    : undefined;

  const storyBeat = stampedTarget
    ? {
        chapter: "Chapter III · Express Dispatch",
        text: `Sealed and away! Your wax-stamped parcel is sliding down the express chute to ${stampedTarget.label}.`,
      }
    : suggestedRoute
      ? {
          chapter: "Chapter II · Clerk's Hunch",
          text: `12:04 AM · The Midnight Mail Train dropped a smudged parcel—but our clerk recognizes the ink near ${suggestedRoute}.`,
        }
      : {
          chapter: "Chapter I · Midnight Arrival",
          text: "12:04 AM · The Midnight Mail Train tossed one stray parcel onto your window counter, and the rain smudged the street name.",
        };

  return (
    <section
      className="post-office"
      aria-labelledby="pocket-post-office-heading"
    >
      <header className="office-header">
        <div>
          <span className="office-kicker">Dead Letter Office · Sorting Desk</span>
          <h1 id="pocket-post-office-heading" className="office-title">
            The Pocket Post Office
          </h1>
          <p className="office-subtitle">
            Clerk on duty: a misdirected parcel just landed on the counter. Drag
            it into a pigeonhole—or press Tab + Enter/Space—to stamp and route
            it.
          </p>
        </div>

        <div className="scalloped-stamp" aria-label="HTTP 404 Dead Letter">
          <div className="scalloped-stamp-inner">
            <span className="scalloped-stamp-code">404</span>
            <span className="scalloped-stamp-label">Dead Letter</span>
          </div>
        </div>
      </header>

      <figure className="story-frame">
        <img
          src="/post-office-scene.jpg"
          alt="Warm storybook illustration of The Pocket Post Office counter at midnight, showing a glowing brass lamp, a tied parcel with a wax stamp, and a mail train steaming past an arched starry window."
          width={1200}
          height={569}
          className="story-scene-img"
        />
        <figcaption className="story-caption">
          <span className="story-chapter">{storyBeat.chapter}</span>
          <span className="story-text">{storyBeat.text}</span>
        </figcaption>
      </figure>

      <div className="pigeonhole-rack" aria-label="Sorting pigeonholes">
        <div className="rack-header">
          <p className="rack-label" id="pigeonhole-rack-label">
            Dead Letter Sorting Rack
          </p>
          <p className="rack-shortcut-hint">
            Click, drag letter, or Tab + Enter
          </p>
        </div>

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
        <div className="counter-status-bar">
          <p
            className="counter-hint"
            role="status"
            aria-live="polite"
            aria-atomic="true"
          >
            {stampedTarget
              ? `Letter sorted into ${stampedTarget.label}`
              : "Drag the letter into a pigeonhole or select a box with Tab + Enter."}
          </p>

          <div className="counter-controls">
            <button
              type="button"
              className="mute-toggle-btn"
              aria-pressed={isMuted}
              onClick={handleToggleMute}
            >
              {isMuted ? "🔇 Muted" : "🔊 Sound"}
            </button>
            <span className="counter-badge">HTTP 404</span>
          </div>
        </div>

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
          <div className="letter-ledger-strip">
            <span>Parcel Post · Return to Sender</span>
            <span>Clerk Desk 01</span>
          </div>

          <div className="letter-top-row">
            <div className="postmark-group">
              <button
                type="button"
                className="postmark-ring postmark-button"
                aria-label="Pocket Post 404 postmark"
                onClick={handlePostmarkClick}
              >
                <span>Pocket</span>
                <span>Post</span>
                <span>404</span>
              </button>
              <div className="postmark-bars" aria-hidden="true" />
              {secretUnlocked && (
                <span className="secret-sparkle" aria-hidden="true">
                  ✨💌✨
                </span>
              )}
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

            {secretUnlocked && (
              <p className="secret-clerk-note" role="status">
                📬 Secret clerk log: 5 postmark taps unlocked! Even lost
                letters deserve a careful stamp.
              </p>
            )}
          </div>

          {stampedTarget && (
            <>
              <div className="emoji-burst" aria-hidden="true">
                {SORT_EMOJIS.map((emoji, idx) => (
                  <span
                    key={emoji}
                    className={`emoji-particle emoji-particle-${idx + 1}`}
                  >
                    {emoji}
                  </span>
                ))}
              </div>

              <div className="wax-seal" aria-hidden="true">
                <div className="wax-seal-core">
                  <span className="wax-seal-title">Sorted</span>
                  <span className="wax-seal-dest">{stampedTarget.label}</span>
                </div>
              </div>
            </>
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
