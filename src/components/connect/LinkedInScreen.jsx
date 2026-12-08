import { CONTACT_CONFIG } from '../../data/contact.js';
import { LinkedInAppIcon } from './AppIcons.jsx';
import { AppTopBar } from './EmailCopyScanner.jsx';

/**
 * Fallback in-phone screen when `CONTACT_CONFIG.linkedin.url` is not yet configured.
 */
export default function LinkedInScreen({ onBack }) {
  const url = (CONTACT_CONFIG.linkedin.url || '').trim();

  return (
    <div className="w-full h-full flex flex-col bg-paper text-ink">
      <AppTopBar title="LinkedIn" onBack={onBack} badge="PROFILE" />

      <div className="flex-1 min-h-0 px-4 py-5 flex flex-col justify-between gap-4">
        <div className="rounded-2xl border border-ink/20 bg-surface p-4 flex flex-col gap-3">
          <span className="w-10 h-10 rounded-xl bg-ink text-paper flex items-center justify-center">
            <LinkedInAppIcon className="w-5 h-5" />
          </span>

          <div>
            <h3 className="font-display font-bold text-[15px] text-ink">
              {CONTACT_CONFIG.owner.name}
            </h3>
            <p className="font-sans text-[11px] text-muted mt-1 leading-relaxed">
              {url
                ? 'Open LinkedIn profile in a new browser tab.'
                : 'LinkedIn profile URL is not linked yet.'}
            </p>
          </div>

          {!url && (
            <p className="font-mono text-[9px] text-muted bg-paper border border-ink/12 rounded-lg p-2.5 leading-snug">
              Configure <span className="text-ink">CONTACT_CONFIG.linkedin.url</span> in{' '}
              <span className="text-ink">src/data/contact.js</span>
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={onBack}
          className="w-full rounded-xl bg-ink text-paper py-2.5 px-3 font-mono text-[10px] uppercase tracking-[0.1em] hover:bg-accent active:scale-[0.98] transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          ← BACK TO HOME SCREEN
        </button>
      </div>
    </div>
  );
}
