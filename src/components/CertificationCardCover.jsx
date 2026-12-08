/**
 * Restrained geometric card background layers + creative hierarchy for the
 * 5 collapsed certification business cards in AlloyCertificationsAccordion.
 * Strictly uses byT palette tokens: #F5F3EE, #171717, #D95B35, #B94729, #D9D6CF.
 */

export const CARD_SHELL_STYLES = [
  // 01: Ink Black base with burnt-orange diagonal cut
  {
    article: 'bg-[#171717] border-[#171717]',
    openBorder: 'bg-[#171717] border-[#171717]',
    mobileBar: 'bg-[#171717] text-[#F5F3EE]',
    mobileAccent: 'text-[#D95B35]',
    mobileMuted: 'text-[#F5F3EE]/65',
    mobileDot: 'bg-[#D95B35]',
  },
  // 02: Warm Off-White paper with Concrete arch & burnt-orange details
  {
    article: 'bg-[#F5F3EE] border-[#171717]/20 hover:border-[#171717]',
    openBorder: 'bg-[#F5F3EE] border-[#171717]',
    mobileBar: 'bg-[#F5F3EE] text-[#171717]',
    mobileAccent: 'text-[#D95B35]',
    mobileMuted: 'text-[#77736D]',
    mobileDot: 'bg-[#D95B35]',
  },
  // 03: Burnt Orange dominant with Muted Orange & Ink Black arc
  {
    article: 'bg-[#D95B35] border-[#B94729] hover:border-[#171717]',
    openBorder: 'bg-[#D95B35] border-[#171717]',
    mobileBar: 'bg-[#D95B35] text-[#F5F3EE]',
    mobileAccent: 'text-[#171717]',
    mobileMuted: 'text-[#F5F3EE]/85',
    mobileDot: 'bg-[#171717]',
  },
  // 04: Concrete Grey architectural card with top Ink Black block
  {
    article: 'bg-[#D9D6CF] border-[#171717]/25 hover:border-[#171717]',
    openBorder: 'bg-[#D9D6CF] border-[#171717]',
    mobileBar: 'bg-[#D9D6CF] text-[#171717]',
    mobileAccent: 'text-[#D95B35]',
    mobileMuted: 'text-[#171717]/70',
    mobileDot: 'bg-[#D95B35]',
  },
  // 05: Split Ink Black & Warm Off-White duotone card
  {
    article: 'bg-[#171717] border-[#171717]',
    openBorder: 'bg-[#171717] border-[#171717]',
    mobileBar: 'bg-[#171717] text-[#F5F3EE]',
    mobileAccent: 'text-[#D95B35]',
    mobileMuted: 'text-[#F5F3EE]/70',
    mobileDot: 'bg-[#D95B35]',
  },
];

function PanelMark({ vertRef, isActive, strokeOpacity = '0.35' }) {
  return (
    <svg
      width="28"
      height="28"
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <circle
        cx="18"
        cy="18"
        r="14.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeOpacity={isActive ? '0.8' : strokeOpacity}
      />
      <path
        d="M11.5 18h13"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
      />
      <path
        ref={vertRef}
        d="M18 11.5v13"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Renders the distinct business-card cover interior for each of the 5 horizontal panels.
 * Works cleanly both in full collapsed width (~210–255px) and narrow spine width (~86–96px).
 */
export default function CertificationCardCover({
  cert,
  index,
  isOpen,
  anyOpen,
  markVertRef,
}) {
  const isCompressed = anyOpen;

  switch (index) {
    // ── 01: Ink Black + Diagonal Burnt-Orange Slice + Bleeding "01" Stencil ───────────
    case 0:
      return (
        <div className="relative w-full h-full flex flex-col justify-between p-4 lg:p-5 text-[#F5F3EE]">
          {/* Oversized cropped background numeral bleeding past right edge */}
          <span
            aria-hidden="true"
            className="pointer-events-none select-none font-display font-extrabold leading-none tracking-[-0.06em] text-[#F5F3EE]/[0.065] absolute -right-4 top-10 text-[7.5rem] lg:text-[9rem]"
          >
            01
          </span>

          {/* Lower diagonal burnt-orange & muted-orange architectural blocks */}
          <div
            aria-hidden="true"
            style={{
              clipPath: 'polygon(0 78%, 100% 62%, 100% 100%, 0 100%)',
            }}
            className="pointer-events-none absolute inset-0 bg-[#D95B35] transition-transform duration-300 group-hover:translate-y-[-2px]"
          />
          <div
            aria-hidden="true"
            style={{
              clipPath: 'polygon(36% 100%, 100% 72%, 100% 100%)',
            }}
            className="pointer-events-none absolute inset-0 bg-[#B94729]"
          />

          {/* Top bar: Number top-left, Expand mark top-right (stacks cleanly when narrow) */}
          <div
            className={`relative z-10 flex items-center ${
              isCompressed ? 'flex-col gap-2.5' : 'justify-between w-full'
            }`}
          >
            <span className="font-mono text-[12px] font-medium tracking-[0.12em] text-[#D95B35]">
              {cert.index}
            </span>
            <span className={isOpen ? 'text-[#D95B35]' : 'text-[#F5F3EE]/85'}>
              <PanelMark vertRef={markVertRef} isActive={isOpen} />
            </span>
          </div>

          {/* Center: Bold vertical title anchored left-center on ink black */}
          <div
            className={`relative z-10 my-auto flex ${
              isCompressed ? 'justify-center' : 'justify-start pl-1'
            }`}
          >
            <span
              style={{
                writingMode: 'vertical-rl',
                transform: 'rotate(180deg)',
              }}
              className={`font-display font-bold leading-[1.06] tracking-[-0.03em] text-[#F5F3EE] whitespace-nowrap transition-all duration-300 ${
                isCompressed
                  ? 'text-[1.1rem] lg:text-[1.18rem]'
                  : 'text-[1.45rem] lg:text-[1.6rem]'
              }`}
            >
              {cert.shortTitle}
            </span>
          </div>

          {/* Bottom: Organization tucked inside burnt-orange block */}
          <div
            className={`relative z-10 pt-2 border-t border-[#F5F3EE]/30 w-full ${
              isCompressed ? 'text-center' : 'text-right'
            }`}
          >
            <span className="block font-mono text-[9.5px] uppercase tracking-[0.1em] leading-[1.35] text-[#F5F3EE] line-clamp-2">
              {cert.shortOrg}
            </span>
          </div>
        </div>
      );

    // ── 02: Warm Off-White Paper + Concrete Arch + Crisp Ink Rule ─────────────────────
    case 1:
      return (
        <div className="relative w-full h-full flex flex-col justify-between p-4 lg:p-5 text-[#171717]">
          {/* Warm concrete geometric arch sweeping from right edge */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-14 top-1/2 -translate-y-1/2 w-44 h-64 rounded-l-full bg-[#D9D6CF]/85 transition-transform duration-300 group-hover:-translate-x-1"
          />

          {/* Thin vertical ink guide + small solid burnt-orange geometric dot */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-4 top-20 bottom-16 w-px bg-[#171717]/15"
          />
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute right-5 top-[44%] w-3.5 h-3.5 rounded-full bg-[#D95B35] transition-transform duration-300 group-hover:scale-110 ${
              isCompressed ? 'opacity-0' : 'opacity-100'
            }`}
          />

          {/* Top bar: Expand mark left, burnt-orange serial right */}
          <div
            className={`relative z-10 flex items-center pb-3 border-b border-[#171717]/15 ${
              isCompressed
                ? 'flex-col-reverse gap-2.5'
                : 'justify-between w-full'
            }`}
          >
            <span className={isOpen ? 'text-[#D95B35]' : 'text-[#171717]'}>
              <PanelMark
                vertRef={markVertRef}
                isActive={isOpen}
                strokeOpacity="0.45"
              />
            </span>
            <span className="font-mono text-[13px] font-medium tracking-[0.08em] text-[#D95B35]">
              {cert.index}
            </span>
          </div>

          {/* Center: Bold upright/rotated Bricolage title */}
          <div className="relative z-10 my-auto flex justify-center">
            <span
              style={{
                writingMode: 'vertical-rl',
                transform: 'rotate(180deg)',
              }}
              className={`font-display font-bold leading-[1.05] tracking-[-0.03em] text-[#171717] whitespace-nowrap transition-all duration-300 ${
                isCompressed
                  ? 'text-[1.1rem] lg:text-[1.18rem]'
                  : 'text-[1.45rem] lg:text-[1.6rem]'
              }`}
            >
              {cert.shortTitle}
            </span>
          </div>

          {/* Bottom: Organization above minimal dark ink base bar */}
          <div className="relative z-10 w-full">
            <span
              className={`block font-mono text-[9.5px] uppercase tracking-[0.09em] leading-[1.35] text-[#171717]/80 mb-2.5 line-clamp-2 ${
                isCompressed ? 'text-center' : 'text-left'
              }`}
            >
              {cert.shortOrg}
            </span>
            <div className="h-2 w-full bg-[#171717] rounded-xs" />
          </div>
        </div>
      );

    // ── 03: Burnt Orange Dominant + Muted Orange Upper Block + Curved Ink Base ────────
    case 2:
      return (
        <div className="relative w-full h-full flex flex-col justify-between p-4 lg:p-5 text-[#FFFFFF]">
          {/* Muted orange upper-left architectural block */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-0 w-[68%] h-[36%] bg-[#B94729]"
          />

          {/* Oversized cropped background display letters bleeding off right edge */}
          <span
            aria-hidden="true"
            className="pointer-events-none select-none font-display font-extrabold leading-none tracking-[-0.06em] text-[#F5F3EE]/[0.15] absolute -right-5 top-[22%] text-[7.5rem] lg:text-[8.75rem]"
          >
            AI
          </span>

          {/* Lower-right curved ink black form rising from bottom */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-10 -right-10 w-44 h-44 rounded-tl-[88px] bg-[#171717] transition-transform duration-300 group-hover:scale-[1.04]"
          />

          {/* Top: Centered monochrome index rule */}
          <div
            className={`relative z-10 flex items-center ${
              isCompressed ? 'flex-col gap-2' : 'justify-between w-full'
            }`}
          >
            <span className="font-mono text-[12px] font-medium tracking-[0.12em] text-[#F5F3EE]">
              {cert.index}
            </span>
            <span className="hidden sm:block h-px flex-1 mx-3 bg-[#F5F3EE]/35" />
            <span className="font-mono text-[9.5px] uppercase tracking-[0.08em] text-[#F5F3EE]/90">
              {isCompressed ? '' : 'OCI'}
            </span>
          </div>

          {/* Center: Bold italic-leaning Bricolage title */}
          <div
            className={`relative z-10 my-auto flex ${
              isCompressed ? 'justify-center' : 'justify-start pl-1'
            }`}
          >
            <span
              style={{
                writingMode: 'vertical-rl',
                transform: 'rotate(180deg)',
              }}
              className={`font-display font-extrabold leading-[1.06] tracking-[-0.03em] text-[#F5F3EE] whitespace-nowrap transition-all duration-300 ${
                isCompressed
                  ? 'text-[1.1rem] lg:text-[1.18rem]'
                  : 'text-[1.48rem] lg:text-[1.64rem]'
              }`}
            >
              {cert.shortTitle}
            </span>
          </div>

          {/* Bottom: Organization left + Expand mark seated in ink curve right */}
          <div
            className={`relative z-10 flex items-end w-full ${
              isCompressed
                ? 'flex-col items-center gap-2.5'
                : 'justify-between gap-2'
            }`}
          >
            <span
              className={`font-mono text-[9.5px] uppercase tracking-[0.09em] leading-[1.35] text-[#F5F3EE] line-clamp-2 ${
                isCompressed ? 'text-center' : 'text-left max-w-[110px]'
              }`}
            >
              {cert.shortOrg}
            </span>
            <span className={isOpen ? 'text-[#D95B35]' : 'text-[#F5F3EE]'}>
              <PanelMark
                vertRef={markVertRef}
                isActive={isOpen}
                strokeOpacity="0.55"
              />
            </span>
          </div>
        </div>
      );

    // ── 04: Concrete Grey + Top Ink Black Block + Vertical Hairline Architecture ─────
    case 3:
      return (
        <div className="relative w-full h-full flex flex-col justify-between p-4 lg:p-5 text-[#171717]">
          {/* Upper deep ink black header zone with subtle burnt-orange accent border */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-0 right-0 h-[19%] bg-[#171717] border-b-[3px] border-[#D95B35]"
          />

          {/* Subtle parallel technical hairline rule */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-6 top-[23%] bottom-10 w-px bg-[#171717]/15"
          />

          {/* Oversized cropped numeral bleeding off bottom-left */}
          <span
            aria-hidden="true"
            className="pointer-events-none select-none font-display font-extrabold leading-none tracking-[-0.06em] text-[#171717]/[0.075] -rotate-90 origin-bottom-left absolute left-4 bottom-2 text-[6.75rem] lg:text-[8rem]"
          >
            04
          </span>

          {/* Top bar seated inside Ink Black header */}
          <div
            className={`relative z-10 flex items-center ${
              isCompressed ? 'flex-col gap-2 pt-0.5' : 'justify-between w-full pt-1'
            }`}
          >
            <span className="font-mono text-[12px] font-medium tracking-[0.12em] text-[#D95B35]">
              {cert.index}
            </span>
            <span className={isOpen ? 'text-[#D95B35]' : 'text-[#F5F3EE]/90'}>
              <PanelMark vertRef={markVertRef} isActive={isOpen} />
            </span>
          </div>

          {/* Center: Clean architectural vertical title on Concrete grey */}
          <div
            className={`relative z-10 my-auto flex pt-4 ${
              isCompressed ? 'justify-center' : 'justify-end pr-3'
            }`}
          >
            <span
              style={{
                writingMode: 'vertical-rl',
                transform: 'rotate(180deg)',
              }}
              className={`font-display font-bold leading-[1.06] tracking-[-0.025em] text-[#171717] whitespace-nowrap transition-all duration-300 ${
                isCompressed
                  ? 'text-[1.06rem] lg:text-[1.14rem]'
                  : 'text-[1.35rem] lg:text-[1.48rem]'
              }`}
            >
              {cert.shortTitle}
            </span>
          </div>

          {/* Bottom: Crisp burnt-orange geometric square + Issuer */}
          <div
            className={`relative z-10 flex items-center w-full pt-2 border-t border-[#171717]/20 ${
              isCompressed ? 'flex-col gap-1.5 text-center' : 'justify-between'
            }`}
          >
            <span
              aria-hidden="true"
              className="w-2.5 h-2.5 bg-[#D95B35] shrink-0"
            />
            <span
              className={`font-mono text-[9.5px] uppercase tracking-[0.09em] leading-[1.35] text-[#171717]/85 line-clamp-2 ${
                isCompressed ? 'text-center' : 'text-right'
              }`}
            >
              {cert.shortOrg}
            </span>
          </div>
        </div>
      );

    // ── 05: Split Ink Black & Warm Off-White Duotone + Quarter-Circle Burnt Orange ────
    case 4:
    default:
      return (
        <div className="relative w-full h-full flex flex-col justify-between p-4 lg:p-5 text-[#F5F3EE]">
          {/* Left muted-orange spine edge accent */}
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute top-0 bottom-0 left-0 w-1.5 transition-colors duration-200 ${
              isOpen ? 'bg-[#D95B35]' : 'bg-[#B94729]'
            }`}
          />

          {/* Top-right burnt-orange geometric quarter-circle curve */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-10 -right-10 w-36 h-36 rounded-full bg-[#D95B35] transition-transform duration-300 group-hover:scale-105"
          />

          {/* Diagonal Warm Off-White lower section */}
          <div
            aria-hidden="true"
            style={{
              clipPath: 'polygon(0 86%, 100% 77%, 100% 100%, 0 100%)',
            }}
            className="pointer-events-none absolute inset-0 bg-[#F5F3EE]"
          />

          {/* Oversized vertical ghost numeral bleeding off bottom-left */}
          <span
            aria-hidden="true"
            className="pointer-events-none select-none font-display font-extrabold leading-none tracking-[-0.06em] text-[#F5F3EE]/[0.055] absolute -left-3 top-14 text-[7.5rem] lg:text-[9rem]"
          >
            05
          </span>

          {/* Top: Number & Mark */}
          <div
            className={`relative z-10 flex items-center ${
              isCompressed ? 'flex-col gap-2.5' : 'justify-between w-full pl-1'
            }`}
          >
            <span className="font-mono text-[12px] font-medium tracking-[0.12em] text-[#F5F3EE]">
              {cert.index}
            </span>
            <span className={isOpen ? 'text-[#F5F3EE]' : 'text-[#F5F3EE]'}>
              <PanelMark
                vertRef={markVertRef}
                isActive={isOpen}
                strokeOpacity="0.6"
              />
            </span>
          </div>

          {/* Center: Oversized vertical title over dark canvas */}
          <div
            className={`relative z-10 my-auto flex ${
              isCompressed ? 'justify-center pb-8' : 'justify-start pl-2 pb-8'
            }`}
          >
            <span
              style={{
                writingMode: 'vertical-rl',
                transform: 'rotate(180deg)',
              }}
              className={`font-display font-bold leading-[1.06] tracking-[-0.03em] text-[#F5F3EE] whitespace-nowrap transition-all duration-300 ${
                isCompressed
                  ? 'text-[1.08rem] lg:text-[1.16rem]'
                  : 'text-[1.42rem] lg:text-[1.56rem]'
              }`}
            >
              {cert.shortTitle}
            </span>
          </div>

          {/* Bottom: High-contrast Ink Black organization inside the off-white diagonal band */}
          <div
            className={`relative z-10 w-full pt-2 ${
              isCompressed ? 'text-center' : 'text-right'
            }`}
          >
            <span className="block font-mono text-[9.5px] font-medium uppercase tracking-[0.1em] leading-[1.35] text-[#171717] line-clamp-2">
              {cert.shortOrg}
            </span>
          </div>
        </div>
      );
  }
}
