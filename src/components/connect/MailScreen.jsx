import { CONTACT_CONFIG } from '../../data/contact.js';
import { ArrowLeftIcon, MailAppIcon } from './AppIcons.jsx';
import Copier from './Copier.jsx';

/**
 * Dedicated in-phone Mail screen showcasing the interactive Copier
 * with a subtle monospace hint underneath and no extra CTA buttons.
 */
export default function MailScreen({ onBack }) {
  const email = (CONTACT_CONFIG.mail.email || '').trim();

  return (
    <div className="w-full h-full flex flex-col bg-paper text-ink overflow-hidden">
      {/* Compact Header below smartphone status bar */}
      <header className="shrink-0 px-4 pt-9 pb-2.5 border-b border-ink/12">
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to phone home screen"
            className="inline-flex items-center gap-1 font-mono text-[9.5px] uppercase tracking-[0.08em] text-ink hover:text-accent active:scale-95 transition-all cursor-pointer py-0.5 pr-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <ArrowLeftIcon className="w-3.5 h-3.5" />
            <span>Back</span>
          </button>

          <span
            aria-hidden="true"
            className="w-6 h-6 rounded-lg bg-accent text-paper flex items-center justify-center shrink-0"
          >
            <MailAppIcon className="w-3.5 h-3.5" />
          </span>
        </div>

        <h2 className="font-display font-extrabold text-[17px] sm:text-[18px] leading-none tracking-[-0.02em] text-ink">
          DROP A NOTE<span className="text-accent">.</span>
        </h2>
        <p className="font-sans text-[10.5px] text-muted leading-tight mt-0.5">
          Copy my email and let&apos;s talk.
        </p>
      </header>

      {/* Proportional Photocopier + Subtle Interaction Hint */}
      <div className="flex-1 min-h-0 px-3 pt-2.5 pb-3 flex flex-col items-center justify-center gap-3 overflow-hidden">
        <div className="w-full max-w-[238px] flex-1 min-h-0 max-h-[364px] flex items-center justify-center overflow-visible">
          <Copier
            label="Email"
            value={email}
            displayValue={email}
            mark="byT·01 COPIER"
            theme="dark"
            sound={true}
            haptics={true}
            keepCopies={true}
          />
        </div>

        <p className="shrink-0 text-center font-mono text-[9px] uppercase tracking-[0.11em] text-muted leading-none select-none">
          CLICK THE EMAIL SLIP TO <span className="text-accent">COPY</span>
        </p>
      </div>
    </div>
  );
}
