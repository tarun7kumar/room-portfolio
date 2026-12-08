import { useCallback, useEffect, useRef, useState } from 'react';
import { useMusic } from '../context/MusicContext.jsx';

const NAV_LINKS = [
  { id: 'about', label: 'ABOUT', path: '/about' },
  { id: 'projects', label: 'PROJECTS', path: '/projects' },
  { id: 'skills', label: 'SKILLS', path: '/skills' },
  { id: 'certifications', label: 'CERTIFICATIONS', path: '/certifications' },
  { id: 'contact', label: 'CONTACT', path: '/contact' },
];

function isRouteActive(pathname, linkPath) {
  if (linkPath === '/projects') {
    return pathname === '/projects' || pathname === '/projects/all';
  }
  return pathname === linkPath;
}

function BackArrowIcon() {
  return (
    <svg
      width="13"
      height="13"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <path
        d="M13 8H3.5M7.5 4L3.5 8l4 4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function Volume2Icon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="shrink-0"
    >
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
      <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
      <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
    </svg>
  );
}

function VolumeXIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="shrink-0"
    >
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
      <line x1="22" y1="9" x2="16" y2="15" />
      <line x1="16" y1="9" x2="22" y2="15" />
    </svg>
  );
}

function NavbarMusicToggle() {
  const { isMuted, toggleMute } = useMusic();

  return (
    <button
      type="button"
      onClick={toggleMute}
      aria-pressed={isMuted}
      aria-label={isMuted ? 'Unmute background music' : 'Mute background music'}
      title={isMuted ? 'Unmute music' : 'Mute music'}
      className="relative w-8 h-8 rounded-full bg-black text-white border border-white/15 flex items-center justify-center shrink-0 cursor-pointer select-none transition-[transform,opacity,background-color,border-color] duration-200 ease-out hover:scale-105 hover:border-white/30 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      {isMuted ? <VolumeXIcon /> : <Volume2Icon />}
    </button>
  );
}

/**
 * Floating Focus Lens Navbar shown on inner portfolio pages.
 * Desktop/tablet: `← BACK TO ROOM | ABOUT  PROJECTS  SKILLS  CERTIFICATIONS  CONTACT | MUTE`
 * Mobile: `← BACK TO ROOM` + mute toggle + animated hamburger that expands links vertically.
 */
export default function FocusLensNavbar({ pathname, onNavigate }) {
  const [isMobile, setIsMobile] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const [focusedIndex, setFocusedIndex] = useState(null);
  const [lensVisible, setLensVisible] = useState(false);

  const navRef = useRef(null);
  const linksContainerRef = useRef(null);
  const linkRefs = useRef([]);
  const lensRef = useRef(null);

  // Spring physics matching FocusLink (stiffness: 420, damping: 38, mass: 0.7)
  const springRef = useRef({
    x: 0,
    y: 0,
    w: 0,
    h: 0,
    vx: 0,
    vy: 0,
    vw: 0,
    vh: 0,
    tx: 0,
    ty: 0,
    tw: 0,
    th: 0,
    rafId: null,
    lastTime: 0,
    initialized: false,
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mobileMq = window.matchMedia('(max-width: 767px)');
    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');

    const sync = () => {
      setIsMobile(mobileMq.matches);
      setReducedMotion(motionMq.matches);
      if (!mobileMq.matches) {
        setMobileOpen(false);
      }
    };

    sync();
    mobileMq.addEventListener?.('change', sync);
    motionMq.addEventListener?.('change', sync);
    return () => {
      mobileMq.removeEventListener?.('change', sync);
      motionMq.removeEventListener?.('change', sync);
    };
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setFocusedIndex(null);
    setLensVisible(false);
  }, [pathname]);

  // Close expanded mobile menu on Escape or click outside
  useEffect(() => {
    if (!mobileOpen) return;

    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    const onPointerDown = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setMobileOpen(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [mobileOpen]);

  const applyLensTransform = useCallback(() => {
    const el = lensRef.current;
    if (!el) return;
    const s = springRef.current;
    el.style.transform = `translate3d(${s.x.toFixed(2)}px, ${s.y.toFixed(2)}px, 0)`;
    el.style.width = `${Math.max(0, s.w).toFixed(2)}px`;
    el.style.height = `${Math.max(0, s.h).toFixed(2)}px`;
  }, []);

  const runLensSpring = useCallback(() => {
    const s = springRef.current;
    if (s.rafId !== null) return;
    s.lastTime = performance.now();

    const step = (now) => {
      const dt = Math.min(0.032, Math.max(0.001, (now - s.lastTime) / 1000));
      s.lastTime = now;

      const stiffness = 420;
      const damping = 38;
      const mass = 0.7;

      const integrate = (cur, vel, target) => {
        const accel = (-stiffness * (cur - target) - damping * vel) / mass;
        const nextVel = vel + accel * dt;
        const nextCur = cur + nextVel * dt;
        return [nextCur, nextVel];
      };

      [s.x, s.vx] = integrate(s.x, s.vx, s.tx);
      [s.y, s.vy] = integrate(s.y, s.vy, s.ty);
      [s.w, s.vw] = integrate(s.w, s.vw, s.tw);
      [s.h, s.vh] = integrate(s.h, s.vh, s.th);

      applyLensTransform();

      const settled =
        Math.abs(s.tx - s.x) < 0.15 &&
        Math.abs(s.ty - s.y) < 0.15 &&
        Math.abs(s.tw - s.w) < 0.15 &&
        Math.abs(s.th - s.h) < 0.15 &&
        Math.abs(s.vx) < 0.5 &&
        Math.abs(s.vy) < 0.5;

      if (settled) {
        s.x = s.tx;
        s.y = s.ty;
        s.w = s.tw;
        s.h = s.th;
        s.vx = 0;
        s.vy = 0;
        s.vw = 0;
        s.vh = 0;
        applyLensTransform();
        s.rafId = null;
        return;
      }

      s.rafId = window.requestAnimationFrame(step);
    };

    s.rafId = window.requestAnimationFrame(step);
  }, [applyLensTransform]);

  useEffect(() => {
    return () => {
      if (springRef.current.rafId !== null) {
        window.cancelAnimationFrame(springRef.current.rafId);
      }
    };
  }, []);

  const moveLensTo = useCallback(
    (index) => {
      setFocusedIndex(index);
      const container = linksContainerRef.current;
      const target = linkRefs.current[index];
      if (!container || !target) return;

      const tx = target.offsetLeft;
      const ty = target.offsetTop;
      const tw = target.offsetWidth;
      const th = target.offsetHeight;

      const s = springRef.current;
      s.tx = tx;
      s.ty = ty;
      s.tw = tw;
      s.th = th;

      if (!s.initialized || reducedMotion || !lensVisible) {
        s.x = tx;
        s.y = ty;
        s.w = tw;
        s.h = th;
        s.vx = 0;
        s.vy = 0;
        s.vw = 0;
        s.vh = 0;
        s.initialized = true;
        applyLensTransform();
      } else {
        runLensSpring();
      }

      setLensVisible(true);
    },
    [applyLensTransform, lensVisible, reducedMotion, runLensSpring]
  );

  const clearLens = useCallback(() => {
    setFocusedIndex(null);
    setLensVisible(false);
  }, []);

  const handleLinkClick = (e, path) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    onNavigate(path);
    setMobileOpen(false);
  };

  return (
    <div className="pointer-events-none fixed top-3 inset-x-0 z-40 px-3 sm:px-4 flex justify-center">
      <nav
        ref={navRef}
        aria-label="Primary navigation"
        className={`focus-nav-motion pointer-events-auto bg-ink text-paper border border-white/10 rounded-2xl shadow-[0_16px_36px_-14px_rgba(0,0,0,0.35),0_1px_2px_rgba(0,0,0,0.2)] overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isMobile
            ? 'w-[min(350px,calc(100vw-1.5rem))]'
            : 'w-auto max-w-[calc(100vw-1.5rem)]'
        }`}
      >
        <div
          className={`flex ${
            isMobile ? 'flex-col' : 'flex-row items-center'
          }`}
        >
          {/* Top / Left Bar: Integrated Back to Room control (+ mobile hamburger) */}
          <div
            className={`flex items-center justify-between ${
              isMobile ? 'w-full h-[52px] pl-4 pr-2' : 'h-[46px] shrink-0'
            }`}
          >
            <a
              href="/"
              onClick={(e) => handleLinkClick(e, '/')}
              className={`inline-flex items-center gap-2 font-mono text-[10.5px] md:text-[11px] lg:text-[11.5px] font-medium uppercase tracking-[0.08em] text-paper/80 hover:text-paper transition-colors whitespace-nowrap select-none focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-accent ${
                isMobile ? 'py-2 px-1' : 'h-full pl-4 pr-3.5'
              }`}
            >
              <BackArrowIcon />
              <span>BACK TO ROOM</span>
            </a>

            {isMobile && (
              <div className="flex items-center gap-1.5">
                <NavbarMusicToggle />
                <button
                  type="button"
                  onClick={() => setMobileOpen((prev) => !prev)}
                aria-expanded={mobileOpen}
                aria-controls="byt-focus-lens-mobile-links"
                aria-label={
                  mobileOpen ? 'Close navigation menu' : 'Open navigation menu'
                }
                className="relative w-10 h-10 flex items-center justify-center cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-accent"
              >
                <span
                  aria-hidden="true"
                  className="focus-nav-motion absolute left-[11px] w-[18px] h-[2px] rounded-full bg-paper transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  style={{
                    top: mobileOpen ? '19px' : '16px',
                    transform: mobileOpen ? 'rotate(45deg)' : 'rotate(0deg)',
                  }}
                />
                <span
                  aria-hidden="true"
                  className="focus-nav-motion absolute left-[11px] w-[18px] h-[2px] rounded-full bg-paper transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  style={{
                    top: mobileOpen ? '19px' : '23px',
                    transform: mobileOpen ? 'rotate(-45deg)' : 'rotate(0deg)',
                  }}
                />
              </button>
              </div>
            )}
          </div>

          {/* Mobile Expandable Vertical Links */}
          {isMobile ? (
            <div
              id="byt-focus-lens-mobile-links"
              className={`focus-nav-motion grid transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                mobileOpen
                  ? 'grid-rows-[1fr] opacity-100 border-t border-white/10'
                  : 'grid-rows-[0fr] opacity-0'
              }`}
            >
              <div className="overflow-hidden">
                <ul className="flex flex-col py-2 px-2">
                  {NAV_LINKS.map((link) => {
                    const active = isRouteActive(pathname, link.path);
                    return (
                      <li key={link.id}>
                        <a
                          href={link.path}
                          aria-current={active ? 'page' : undefined}
                          onClick={(e) => handleLinkClick(e, link.path)}
                          className={`flex items-center justify-between px-3 py-2.5 rounded-lg font-mono text-[12px] font-medium uppercase tracking-[0.08em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent ${
                            active
                              ? 'text-paper bg-white/[0.06]'
                              : 'text-paper/65 hover:text-paper'
                          }`}
                        >
                          <span>{link.label}</span>
                          {active && (
                            <span
                              aria-hidden="true"
                              className="w-1.5 h-1.5 rounded-full bg-accent"
                            />
                          )}
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          ) : (
            /* Desktop & Tablet Horizontal Focus Lens Links */
            <div className="border-l border-white/10">
              <div
                ref={linksContainerRef}
                onMouseLeave={clearLens}
                className="relative flex items-center px-1.5 md:px-2 lg:px-2.5 py-1"
              >
                {/* Animated Focus Lens Brackets (#D95B35) gliding via spring */}
                <div
                  ref={lensRef}
                  aria-hidden="true"
                  className={`pointer-events-none absolute top-0 left-0 transition-opacity duration-200 ${
                    lensVisible ? 'opacity-100' : 'opacity-0'
                  }`}
                >
                  <span className="absolute top-1 left-1 w-2 h-2 border-t-[1.5px] border-l-[1.5px] border-accent" />
                  <span className="absolute top-1 right-1 w-2 h-2 border-t-[1.5px] border-r-[1.5px] border-accent" />
                  <span className="absolute bottom-1 left-1 w-2 h-2 border-b-[1.5px] border-l-[1.5px] border-accent" />
                  <span className="absolute bottom-1 right-1 w-2 h-2 border-b-[1.5px] border-r-[1.5px] border-accent" />
                </div>

                {NAV_LINKS.map((link, idx) => {
                  const active = isRouteActive(pathname, link.path);
                  const isFocused = focusedIndex === idx;
                  const isDimmed = focusedIndex !== null && !isFocused;

                  return (
                    <a
                      key={link.id}
                      ref={(el) => {
                        linkRefs.current[idx] = el;
                      }}
                      href={link.path}
                      aria-current={active ? 'page' : undefined}
                      onMouseEnter={() => moveLensTo(idx)}
                      onFocus={() => moveLensTo(idx)}
                      onBlur={(e) => {
                        if (
                          !linksContainerRef.current?.contains(e.relatedTarget)
                        ) {
                          clearLens();
                        }
                      }}
                      onClick={(e) => handleLinkClick(e, link.path)}
                      style={{
                        opacity: isFocused
                          ? 1
                          : isDimmed
                            ? 0.38
                            : active
                              ? 1
                              : 0.66,
                        transform: isDimmed ? 'scale(0.97)' : 'scale(1)',
                        filter:
                          isDimmed && !reducedMotion ? 'blur(0.45px)' : 'none',
                      }}
                      className="relative px-2 md:px-2.5 lg:px-3.5 py-2.5 font-mono text-[10.5px] md:text-[11px] lg:text-[12px] font-medium uppercase tracking-[0.07em] text-paper whitespace-nowrap transition-[opacity,transform,filter,color] duration-200 ease-out focus-visible:outline-none"
                    >
                      <span>{link.label}</span>
                      {active && (
                        <span
                          aria-hidden="true"
                          className="absolute left-1/2 -translate-x-1/2 bottom-1 w-1 h-1 rounded-full bg-accent"
                        />
                      )}
                    </a>
                  );
                })}
              </div>
            </div>
          )}

          {!isMobile && (
            <div className="border-l border-white/10 pl-2.5 pr-2.5 h-[46px] flex items-center shrink-0">
              <NavbarMusicToggle />
            </div>
          )}
        </div>
      </nav>
    </div>
  );
}
