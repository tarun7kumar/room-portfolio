import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import PhoneFrame from './PhoneFrame.jsx';
import PhoneScreen from './PhoneScreen.jsx';

/**
 * Full-screen portaled presentation for the interactive Connect smartphone.
 * Blurs and softly dims the bedroom illustration or current section behind a
 * centered, straight-on PhoneFrame without disturbing music playback or routing.
 */
export default function ConnectModal({ isOpen, onClose }) {
  const [rendered, setRendered] = useState(isOpen);
  const [isVisible, setIsVisible] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const closeButtonRef = useRef(null);
  const previousFocusRef = useRef(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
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
        return undefined;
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
    if (!rendered) return undefined;

    const timer = window.setTimeout(
      () => setRendered(false),
      reducedMotion ? 0 : 210
    );
    return () => window.clearTimeout(timer);
  }, [isOpen, reducedMotion, rendered]);

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  // Lock page scroll & mark #root inert while Connect phone modal is open
  useEffect(() => {
    if (!rendered) return undefined;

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

    const lockTargets = Array.from(
      document.querySelectorAll('[data-scroll-lock-target="true"]')
    ).map((el) => {
      const savedScrollTop = el.scrollTop;
      const savedOverflowY = el.style.overflowY;
      const savedPaddingRight = el.style.paddingRight;
      const gap = el.offsetWidth - el.clientWidth;

      el.style.overflowY = 'hidden';
      if (gap > 0) el.style.paddingRight = `${gap}px`;

      return { el, savedScrollTop, savedOverflowY, savedPaddingRight };
    });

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

      for (const item of lockTargets) {
        item.el.style.overflowY = item.savedOverflowY;
        item.el.style.paddingRight = item.savedPaddingRight;
        item.el.scrollTop = item.savedScrollTop;
      }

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

  if (!rendered || typeof document === 'undefined') return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Connect Smartphone"
      className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6"
    >
      {/* Blurred & softly dimmed backdrop */}
      <div
        aria-hidden="true"
        onClick={onClose}
        className={`modal-backdrop-motion fixed inset-0 bg-ink/45 backdrop-blur-[8px] transition-all duration-200 ease-out ${
          isVisible ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Centered Phone container + explicit Close button */}
      <div
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
        className={`modal-card-motion relative z-[101] flex flex-col items-center gap-3 max-h-[96dvh] transition-all duration-200 ease-out ${
          isVisible
            ? 'opacity-100 scale-100 translate-y-0'
            : 'opacity-0 scale-[0.96] translate-y-3'
        }`}
      >
        <div className="w-full flex justify-end">
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close Connect phone"
            className="inline-flex items-center gap-2 rounded-full bg-ink text-surface border border-surface/20 px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] shadow-[0_8px_22px_rgba(0,0,0,0.3)] hover:bg-accent hover:border-accent transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <span>Close</span>
            <span aria-hidden="true" className="text-sm leading-none">
              ×
            </span>
          </button>
        </div>

        {/* Responsive straight-on smartphone keeping exact 300:620 hardware proportion */}
        <div className="w-[min(308px,calc(100vw-2rem),calc((100dvh-5.5rem)*300/620))] aspect-[300/620] shrink-0">
          <PhoneFrame
            frameColor="#1C1C1E"
            edgeColor="#3A3A3C"
            screenColor="#F5F3EE"
            bezel={10}
            radius={48}
            camera="pill"
            showButtons={true}
            rotate={0}
            tilt={0}
            shadow={true}
            shadowColor="rgba(0, 0, 0, 0.4)"
          >
            <PhoneScreen />
          </PhoneFrame>
        </div>
      </div>
    </div>,
    document.body
  );
}
