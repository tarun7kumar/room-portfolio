import { useState } from 'react';
import { CONTACT_CONFIG } from '../../data/contact.js';
import {
  ArcadeAppIcon,
  GitHubAppIcon,
  LinkedInAppIcon,
  MailAppIcon,
  NotesDocIcon,
} from './AppIcons.jsx';

function EditorialHeader() {
  return (
    <header className="shrink-0">
      <div className="mb-1.5">
        <span className="inline-flex items-center gap-1 font-display font-bold text-[11px] tracking-tight text-ink">
          <span>{CONTACT_CONFIG.wordmark}</span>
          <span
            aria-hidden="true"
            className="w-1.5 h-1.5 rounded-full bg-accent"
          />
        </span>
      </div>

      <h2 className="font-display font-extrabold text-[23px] sm:text-[25px] leading-[0.94] tracking-[-0.03em] text-ink">
        LET&apos;S CONNECT<span className="text-accent">.</span>
      </h2>

      <p className="mt-1 font-sans text-[11px] leading-[1.3] text-muted">
        {CONTACT_CONFIG.subtitle}
      </p>

      <div aria-hidden="true" className="mt-2.5 h-px w-full bg-ink/15" />
    </header>
  );
}

function AppGrid({ onOpenApp }) {
  const hasLinkedInUrl = Boolean(CONTACT_CONFIG.linkedin.url?.trim());

  const baseTileMotion =
    'group relative rounded-2xl p-2.5 flex flex-col justify-between text-left cursor-pointer select-none transition-[transform,box-shadow,border-color,background-color] duration-150 ease-out hover:-translate-y-0.5 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent';

  return (
    <section aria-label="Connect apps" className="shrink-0 flex flex-col gap-2">
      {/* Row 1: Asymmetric Wide GitHub + Compact Burnt-Orange Mail */}
      <div className="grid grid-cols-[1.35fr_1fr] gap-2">
        <a
          href={CONTACT_CONFIG.github.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Open Tarun's GitHub profile in a new tab"
          className={`${baseTileMotion} h-[80px] bg-ink text-paper shadow-[0_6px_14px_rgba(23,23,23,0.16)] hover:bg-[#232321]`}
        >
          <div className="flex items-start justify-between">
            <GitHubAppIcon className="w-5 h-5 text-paper transition-transform duration-150 group-hover:scale-105" />
            <span className="font-mono text-[9px] text-paper/60 group-hover:text-accent transition-colors">
              ↗
            </span>
          </div>
          <div>
            <p className="font-display font-semibold text-[12.5px] leading-none text-paper">
              {CONTACT_CONFIG.github.label}
            </p>
            <p className="font-mono text-[8.5px] text-paper/65 mt-0.5 truncate">
              {CONTACT_CONFIG.github.handle}
            </p>
          </div>
        </a>

        <button
          type="button"
          onClick={() => onOpenApp('mail')}
          aria-label="Open Mail app"
          className={`${baseTileMotion} h-[80px] bg-accent text-paper shadow-[0_6px_14px_rgba(217,91,53,0.28)] hover:bg-[#c8512d]`}
        >
          <div className="flex items-start justify-between">
            <MailAppIcon className="w-5 h-5 text-paper transition-transform duration-150 group-hover:scale-105" />
            <span
              aria-hidden="true"
              className="w-1.5 h-1.5 rounded-full bg-paper/80 mt-0.5"
            />
          </div>
          <div>
            <p className="font-display font-semibold text-[12.5px] leading-none text-paper">
              {CONTACT_CONFIG.mail.label}
            </p>
            <p className="font-mono text-[8px] uppercase tracking-[0.06em] text-paper/85 mt-0.5">
              {CONTACT_CONFIG.mail.email?.trim() ? 'Copy / Send' : 'Open'}
            </p>
          </div>
        </button>
      </div>

      {/* Row 2: Reversed Asymmetric Compact LinkedIn + Wide Arcade */}
      <div className="grid grid-cols-[1fr_1.35fr] gap-2">
        {hasLinkedInUrl ? (
          <a
            href={CONTACT_CONFIG.linkedin.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Open Tarun's LinkedIn profile in a new tab"
            className={`${baseTileMotion} h-[80px] bg-surface border border-ink/20 text-ink shadow-[0_3px_10px_rgba(23,23,23,0.06)] hover:border-ink/45`}
          >
            <div className="flex items-start justify-between">
              <LinkedInAppIcon className="w-5 h-5 text-ink transition-transform duration-150 group-hover:scale-105" />
              <span className="font-mono text-[9px] text-muted group-hover:text-accent transition-colors">
                ↗
              </span>
            </div>
            <div>
              <p className="font-display font-semibold text-[12.5px] leading-none text-ink">
                {CONTACT_CONFIG.linkedin.label}
              </p>
              <p className="font-mono text-[8px] uppercase tracking-[0.06em] text-muted mt-0.5">
                Profile
              </p>
            </div>
          </a>
        ) : (
          <button
            type="button"
            onClick={() => onOpenApp('linkedin')}
            aria-label="Open LinkedIn app"
            className={`${baseTileMotion} h-[80px] bg-surface border border-ink/20 text-ink shadow-[0_3px_10px_rgba(23,23,23,0.06)] hover:border-ink/45`}
          >
            <div className="flex items-start justify-between">
              <LinkedInAppIcon className="w-5 h-5 text-ink transition-transform duration-150 group-hover:scale-105" />
              <span className="font-mono text-[9px] text-muted group-hover:text-accent transition-colors">
                ›
              </span>
            </div>
            <div>
              <p className="font-display font-semibold text-[12.5px] leading-none text-ink">
                {CONTACT_CONFIG.linkedin.label}
              </p>
              <p className="font-mono text-[8px] uppercase tracking-[0.06em] text-muted mt-0.5">
                Link Soon
              </p>
            </div>
          </button>
        )}

        <button
          type="button"
          onClick={() => onOpenApp('arcade')}
          aria-label="Open Arcade app"
          className={`${baseTileMotion} h-[80px] bg-paper halftone-surface border-[1.5px] border-ink text-ink shadow-[2px_2px_0px_#171717] hover:border-accent hover:shadow-[2px_2px_0px_#D95B35]`}
        >
          <div className="flex items-start justify-between">
            <ArcadeAppIcon className="w-5 h-5 text-ink transition-transform duration-150 group-hover:scale-105" />
            <span className="font-mono text-[8px] uppercase tracking-[0.08em] px-1.5 py-0.5 rounded bg-ink text-paper group-hover:bg-accent transition-colors">
              01
            </span>
          </div>
          <div>
            <p className="font-display font-semibold text-[12.5px] leading-none text-ink">
              {CONTACT_CONFIG.arcade.label}
            </p>
            <p className="font-mono text-[8px] uppercase tracking-[0.06em] text-muted mt-0.5">
              COMING SOON
            </p>
          </div>
        </button>
      </div>
    </section>
  );
}

function ResumeNotesWidget() {
  const [showUnlinkedNotice, setShowUnlinkedNotice] = useState(false);
  const resumeUrl = CONTACT_CONFIG.resumePdfUrl;
  const hasResumeUrl = Boolean(resumeUrl);

  return (
    <section
      aria-label="Resume note widget"
      className="shrink-0 rounded-2xl border border-ink/20 bg-surface shadow-[0_4px_14px_rgba(23,23,23,0.06)] overflow-hidden"
    >
      {/* Tactile Notes header strip */}
      <div className="bg-accent/12 border-b border-ink/12 px-3 py-1.5 flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 font-mono text-[8.5px] uppercase tracking-[0.12em] text-ink">
          <NotesDocIcon className="w-3 h-3 text-accent" />
          <span>NOTES · RESUME</span>
        </span>
        <span className="font-mono text-[8px] uppercase tracking-[0.1em] text-muted">
          PDF
        </span>
      </div>

      {/* Ruled note body */}
      <div className="px-3 py-2.5 flex flex-col gap-1.5">
        <div>
          <h3 className="font-display font-bold text-[13.5px] leading-tight text-ink">
            {CONTACT_CONFIG.owner.name}
          </h3>
          <p className="font-mono text-[8.5px] text-accent leading-tight mt-0.5 truncate">
            {CONTACT_CONFIG.owner.role}
          </p>
        </div>

        <p className="font-sans text-[10px] leading-[1.32] text-muted line-clamp-2">
          {CONTACT_CONFIG.owner.resumePreview}
        </p>

        <div className="pt-1.5 border-t border-dashed border-ink/15 flex items-center justify-between gap-2">
          {hasResumeUrl ? (
            <a
              href={resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="View Tarun Kumar's Resume PDF in a new tab"
              className="inline-flex items-center gap-1.5 rounded-full bg-ink text-paper px-2.5 py-1 font-mono text-[8.5px] font-medium uppercase tracking-[0.09em] hover:bg-accent active:scale-95 transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <span>VIEW RESUME</span>
              <span aria-hidden="true">↗</span>
            </a>
          ) : (
            <button
              type="button"
              onClick={() => setShowUnlinkedNotice((prev) => !prev)}
              aria-label="View Tarun Kumar's Resume PDF"
              className="inline-flex items-center gap-1.5 rounded-full bg-ink text-paper px-2.5 py-1 font-mono text-[8.5px] font-medium uppercase tracking-[0.09em] hover:bg-accent active:scale-95 transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <span>VIEW RESUME</span>
              <span aria-hidden="true">↗</span>
            </button>
          )}

          <span className="font-mono text-[8px] text-muted truncate">
            {!hasResumeUrl && showUnlinkedNotice
              ? 'PDF not linked yet'
              : CONTACT_CONFIG.owner.location}
          </span>
        </div>
      </div>
    </section>
  );
}

/**
 * Editorial smartphone home screen combining header, asymmetric 4-app rectangular cards,
 * and Resume Notes widget, with top clearance below the status bar.
 */
export default function HomeScreen({ onOpenApp }) {
  return (
    <div className="w-full h-full flex flex-col justify-between gap-2 px-4 pt-10 pb-3.5 overflow-y-auto ipod-menu-scroll">
      <EditorialHeader />
      <AppGrid onOpenApp={onOpenApp} />
      <ResumeNotesWidget />
    </div>
  );
}
