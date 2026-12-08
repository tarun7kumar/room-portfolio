import { ArcadeAppIcon } from './AppIcons.jsx';
import { AppTopBar } from './EmailCopyScanner.jsx';

/**
 * Arcade app shell structured cleanly inside the phone frame
 * as an editorial container ready for a future mini-game module.
 */
export default function ArcadeScreen({ onBack }) {
  return (
    <div className="w-full h-full flex flex-col bg-paper text-ink">
      <AppTopBar title="Arcade" onBack={onBack} badge="SLOT 01" />

      <div className="flex-1 min-h-0 px-4 py-4 flex flex-col justify-between gap-3 overflow-y-auto ipod-menu-scroll">
        <div className="flex items-center justify-between">
          <div>
            <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-accent">
              BYT ARCADE
            </p>
            <h3 className="font-display font-bold text-[17px] leading-tight text-ink mt-0.5">
              Mini-Game Cabinet
            </h3>
          </div>
          <span className="w-9 h-9 rounded-xl bg-ink text-paper flex items-center justify-center shrink-0">
            <ArcadeAppIcon className="w-4.5 h-4.5" />
          </span>
        </div>

        {/* Dedicated Cartridge / Viewport Slot ready for future mini-game mount */}
        <div className="flex-1 min-h-[210px] rounded-2xl border-[1.5px] border-ink bg-ink text-paper p-4 flex flex-col justify-between relative overflow-hidden shadow-[3px_3px_0px_#D95B35]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                'radial-gradient(rgba(245,243,238,0.45) 1px, transparent 1px)',
              backgroundSize: '8px 8px',
            }}
          />

          <div className="relative z-10 flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 font-mono text-[8.5px] uppercase tracking-[0.12em] text-paper/75">
              <span className="w-1.5 h-1.5 rounded-full bg-accent" />
              INSERT MODULE
            </span>
            <span className="font-mono text-[8.5px] text-paper/55">
              CH · 01
            </span>
          </div>

          <div className="relative z-10 my-auto text-center px-2">
            <p className="font-display font-bold text-[16px] tracking-tight text-paper">
              Game Slot Ready
            </p>
            <p className="mt-1.5 font-sans text-[11px] text-paper/70 leading-relaxed">
              Interactive mini-game container prepared. Drop in a game component here anytime.
            </p>
          </div>

          <div className="relative z-10 pt-2.5 border-t border-paper/15 flex items-center justify-between font-mono text-[8.5px] uppercase tracking-[0.1em] text-paper/65">
            <span>CONTROLS: IDLE</span>
            <span className="text-accent">SOON</span>
          </div>
        </div>

        <button
          type="button"
          onClick={onBack}
          className="w-full rounded-xl border border-ink/25 bg-surface py-2 px-3 font-mono text-[9.5px] uppercase tracking-[0.1em] text-ink hover:border-accent hover:text-accent active:scale-[0.98] transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          ← RETURN TO HOME SCREEN
        </button>
      </div>
    </div>
  );
}
