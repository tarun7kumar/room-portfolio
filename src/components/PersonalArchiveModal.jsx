import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

/**
 * Full-screen portaled presentation for Tarun's Personal Archive scrapbook card.
 * Displays the complete uncropped card above the floating navbar and all page content,
 * with a softly blurred/dimmed backdrop, scroll locking, and Escape/backdrop/button dismissal.
 */
export default function PersonalArchiveModal({ isOpen, card, onClose }) {
  const [rendered, setRendered] = useState(isOpen);
  const [isVisible, setIsVisible] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const closeButtonRef = useRef(null);
  const previousFocusRef = useRef(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = () => setReducedMotion(mq.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  useEffect(() => {
    if (isOpen) {
      setRendered(true);
      if (reducedMotion) {
        setIsVisible(true);
        return;
      }
      setIsVisible(false);
      let raf2 = 0;
      const raf1 = window.requestAnimationFrame(() => {
        raf2 = window.requestAnimationFrame(() => {
          setIsVisible(true);
        });
      });
      return () => {
        window.cancelAnimationFrame(raf1);
        if (raf2) window.cancelAnimationFrame(raf2);
      };
    }

    setIsVisible(false);
    if (!rendered) return;

    const timer = window.setTimeout(
      () => {
        setRendered(false);
      },
      reducedMotion ? 0 : 210
    );
    return () => window.clearTimeout(timer);
  }, [isOpen, reducedMotion, rendered]);

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  // Lock background scrolling, mark #root inert, and restore trigger focus on close
  useEffect(() => {
    if (!rendered) return;

    previousFocusRef.current = document.activeElement;

    const html = document.documentElement;
    const body = document.body;
    const rootEl = document.getElementById('root');

    const prevHtmlOverflow = html.style.overflow;
    const prevBodyOverflow = body.style.overflow;
    const prevBodyPaddingRight = body.style.paddingRight;

    const scrollbarGap =
      window.innerWidth - document.documentElement.clientWidth;

    html.style.overflow = 'hidden';
    body.style.overflow = 'hidden';
    if (scrollbarGap > 0) {
      body.style.paddingRight = `${scrollbarGap}px`;
    }

    if (rootEl) {
      rootEl.setAttribute('inert', '');
      rootEl.setAttribute('aria-hidden', 'true');
    }

    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus({ preventScroll: true });
    }, 20);

    return () => {
      window.clearTimeout(focusTimer);

      html.style.overflow = prevHtmlOverflow;
      body.style.overflow = prevBodyOverflow;
      body.style.paddingRight = prevBodyPaddingRight;

      if (rootEl) {
        rootEl.removeAttribute('inert');
        rootEl.removeAttribute('aria-hidden');
      }

      if (
        previousFocusRef.current &&
        typeof previousFocusRef.current.focus === 'function'
      ) {
        previousFocusRef.current.focus({ preventScroll: true });
      }
    };
  }, [rendered]);

  if (!rendered || !card || typeof document === 'undefined') return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Tarun's Personal Archive Scrapbook"
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-8"
    >
      {/* Dimmed, softly blurred full-viewport backdrop */}
      <div
        aria-hidden="true"
        onClick={onClose}
        className={`modal-backdrop-motion fixed inset-0 bg-ink/55 backdrop-blur-[6px] transition-opacity duration-200 ease-out ${
          isVisible ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Centered, uncropped scrapbook presentation */}
      <div
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
        className={`modal-card-motion relative z-[101] flex max-w-full max-h-full flex-col items-center justify-center transition-all duration-200 ease-out ${
          isVisible
            ? 'opacity-100 scale-100 translate-y-0'
            : 'opacity-0 scale-[0.96] translate-y-3'
        }`}
      >
        <div className="relative flex flex-col items-end gap-2.5 sm:gap-3">
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close Personal Archive"
            className="inline-flex items-center gap-2 rounded-full bg-ink text-surface border border-surface/20 px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] shadow-[0_8px_24px_rgba(0,0,0,0.28)] hover:bg-accent hover:border-accent transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <span>Close</span>
            <span aria-hidden="true" className="text-sm leading-none">
              ×
            </span>
          </button>

          <img
            src={card.src}
            width={card.width}
            height={card.height}
            alt={card.alt}
            decoding="async"
            draggable={false}
            className="block w-auto h-auto max-w-[min(92vw,720px)] max-h-[82dvh] object-contain drop-shadow-[0_24px_48px_rgba(23,23,23,0.36)] select-none"
          />
        </div>
      </div>
    </div>,
    document.body
  );
}
