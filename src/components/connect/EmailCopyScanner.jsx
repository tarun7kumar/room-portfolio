import { useEffect, useRef, useState } from 'react';
import { ArrowLeftIcon } from './AppIcons.jsx';

export function AppTopBar({ title, onBack, badge }) {
  return (
    <header className="shrink-0 px-4 pt-10 pb-2.5 border-b border-ink/12 flex items-center justify-between gap-2 bg-paper/95">
      <button
        type="button"
        onClick={onBack}
        aria-label="Back to phone home screen"
        className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.08em] text-ink hover:text-accent active:scale-95 transition-all cursor-pointer py-1 pr-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <ArrowLeftIcon className="w-3.5 h-3.5" />
        <span>Back</span>
      </button>

      <h2 className="font-display font-bold text-[13px] tracking-tight text-ink truncate">
        {title}
      </h2>

      <span className="font-mono text-[8.5px] uppercase tracking-[0.12em] text-muted min-w-[38px] text-right">
        {badge || 'APP'}
      </span>
    </header>
  );
}

/**
 * Interactive email copy scanner widget inside the phone's Mail screen.
 * Copies the configured email address cleanly with scanner feedback, or reports
 * clearly when no email address has been configured in `src/data/contact.js`.
 */
export default function EmailCopyScanner({ email }) {
  const [copied, setCopied] = useState(false);
  const [scanning, setScanning] = useState(false);
  const resetTimerRef = useRef(null);

  const trimmedEmail = (email || '').trim();
  const hasEmail = Boolean(trimmedEmail);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current) {
        window.clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  const handleCopy = async () => {
    if (!hasEmail) return;

    setScanning(true);
    let didCopy = false;

    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(trimmedEmail);
        didCopy = true;
      }
    } catch {
      didCopy = false;
    }

    if (!didCopy) {
      try {
        const textarea = document.createElement('textarea');
        textarea.value = trimmedEmail;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        didCopy = document.execCommand('copy');
        document.body.removeChild(textarea);
      } catch {
        didCopy = false;
      }
    }

    if (didCopy) {
      setCopied(true);
    }

    if (resetTimerRef.current) {
      window.clearTimeout(resetTimerRef.current);
    }
    resetTimerRef.current = window.setTimeout(() => {
      setScanning(false);
      setCopied(false);
    }, 2000);
  };

  return (
    <div className="group relative rounded-2xl border border-ink/25 bg-surface photocopy-grain p-3.5 overflow-hidden shadow-[0_6px_18px_rgba(23,23,23,0.06)]">
      {/* Scanner framing corners */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-2 left-2 w-2.5 h-2.5 border-t-[1.5px] border-l-[1.5px] border-accent"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-2 right-2 w-2.5 h-2.5 border-t-[1.5px] border-r-[1.5px] border-accent"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-2 left-2 w-2.5 h-2.5 border-b-[1.5px] border-l-[1.5px] border-accent"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-2 right-2 w-2.5 h-2.5 border-b-[1.5px] border-r-[1.5px] border-accent"
      />

      {/* Animated scan beam on hover or copy */}
      <span
        aria-hidden="true"
        className={`connect-scan-beam pointer-events-none absolute inset-x-3 h-[2px] bg-gradient-to-r from-transparent via-accent to-transparent transition-opacity duration-200 ${
          scanning ? 'opacity-95 is-scanning' : 'opacity-0 group-hover:opacity-65 group-hover:is-scanning'
        }`}
      />

      <div className="relative z-10 flex flex-col gap-2.5">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[8.5px] uppercase tracking-[0.14em] text-muted">
            EMAIL SCANNER
          </span>
          <span
            className={`font-mono text-[8.5px] uppercase tracking-[0.1em] ${
              copied
                ? 'text-accent font-medium'
                : hasEmail
                  ? 'text-ink/70'
                  : 'text-muted'
            }`}
          >
            {copied ? 'COPIED ✓' : hasEmail ? 'READY' : 'UNLINKED'}
          </span>
        </div>

        <div className="rounded-xl bg-paper border border-ink/15 px-3 py-2.5">
          {hasEmail ? (
            <p className="font-mono text-[11px] text-ink font-medium break-all leading-snug select-all">
              {trimmedEmail}
            </p>
          ) : (
            <p className="font-mono text-[10px] text-muted leading-snug">
              Email address not linked yet
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={handleCopy}
          disabled={!hasEmail}
          aria-label={
            hasEmail
              ? copied
                ? 'Email copied to clipboard'
                : `Copy email address ${trimmedEmail}`
              : 'Email address not configured yet'
          }
          className={`w-full rounded-xl py-2 px-3 font-mono text-[10px] uppercase tracking-[0.1em] transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
            hasEmail
              ? copied
                ? 'bg-accent text-paper cursor-pointer'
                : 'bg-ink text-paper hover:bg-accent active:scale-[0.98] cursor-pointer'
              : 'bg-concrete/50 text-muted cursor-not-allowed'
          }`}
        >
          {copied ? 'COPIED TO CLIPBOARD ✓' : 'COPY EMAIL'}
        </button>
      </div>
    </div>
  );
}
