import { useRef, useState } from 'react';
import { ABOUT_CONTENT } from '../data/about.js';
import FluidWord from './FluidWord.jsx';
import HalftoneHands from './HalftoneHands.jsx';
import PersonalArchiveModal from './PersonalArchiveModal.jsx';

/**
 * Subtle hand-drawn burnt-orange underline swoop echoing the handwritten
 * `byTarun` signature underline in the portrait artwork.
 */
function HandDrawnUnderline() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 240 22"
      fill="none"
      preserveAspectRatio="none"
      className="ink-detail about-underline-draw pointer-events-none absolute left-[-1%] -bottom-[0.13em] z-[2] w-[101%] h-[0.24em] text-accent"
    >
      <path
        d="M 4 14.5 C 58 9.2, 134 6.2, 234 9.6"
        stroke="currentColor"
        strokeWidth="4.2"
        strokeLinecap="round"
        pathLength="1"
        className="about-underline-stroke"
      />
      <path
        d="M 38 17.8 C 102 14.4, 158 13.8, 210 14.6"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeOpacity="0.65"
        pathLength="1"
        className="about-underline-stroke-secondary"
      />
    </svg>
  );
}

/**
 * Subtle static full-section warm-grey square grid background.
 */
function EditorialBackgroundDetails() {
  return (
    <div
      aria-hidden="true"
      className="about-grid-full pointer-events-none absolute inset-0 select-none z-0"
    />
  );
}

/**
 * Small understated Devanagari handwritten signature ("तरुण") in the upper-left area
 * with a subtle burnt-orange pen flick underneath.
 */
function HindiSignature({ signature }) {
  if (!signature?.src) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none absolute top-[68px] left-2 sm:top-[76px] sm:left-4 lg:top-[82px] lg:left-7 xl:left-10 z-[2] -rotate-[3deg] opacity-85"
    >
      <div className="relative w-[132px] sm:w-[148px] lg:w-[164px]">
        <img
          src={signature.src}
          width={signature.width}
          height={signature.height}
          alt=""
          decoding="async"
          draggable={false}
          className="block w-full h-auto object-contain"
        />
        <svg
          viewBox="0 0 100 14"
          fill="none"
          preserveAspectRatio="none"
          className="ink-detail pointer-events-none absolute left-[29%] top-[76%] w-[44%] h-[9px] text-accent/85"
        >
          <path
            d="M 2 9.5 C 32 5.4, 66 4.8, 97 6.8"
            stroke="currentColor"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </div>
  );
}

/**
 * Hand-drawn Resume button rendered directly from the custom transparent PNG asset.
 * Opens the configured PDF in a new tab when `pdfUrl` is set.
 */
function ResumeButton({ resume }) {
  const [showUnlinkedNotice, setShowUnlinkedNotice] = useState(false);
  const hasUrl = Boolean(resume?.pdfUrl?.trim());
  const { image } = resume;

  const triggerClasses =
    'group inline-block bg-transparent border-0 p-0 rounded-full cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent';

  const imgElement = (
    <img
      src={image.src}
      width={image.width}
      height={image.height}
      alt={image.alt}
      decoding="async"
      draggable={false}
      className="resume-img-motion block w-[155px] sm:w-[172px] md:w-[190px] h-auto object-contain select-none transition-transform duration-200 ease-out group-hover:-translate-y-1 group-hover:-rotate-[1.5deg]"
    />
  );

  return (
    <div className="about-copy-2 mt-3 sm:mt-4 flex flex-wrap items-center gap-3">
      {hasUrl ? (
        <a
          href={resume.pdfUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Open Tarun's Resume PDF"
          className={`${triggerClasses} -ml-[28px] sm:-ml-[31px] md:-ml-[34px]`}
        >
          {imgElement}
        </a>
      ) : (
        <button
          type="button"
          onClick={() => setShowUnlinkedNotice((prev) => !prev)}
          aria-label="Open Tarun's Resume PDF"
          className={`${triggerClasses} -ml-[28px] sm:-ml-[31px] md:-ml-[34px]`}
        >
          {imgElement}
        </button>
      )}

      {!hasUrl && showUnlinkedNotice && (
        <span
          role="status"
          className="font-mono text-[11px] tracking-[0.02em] text-muted"
        >
          Resume PDF not linked yet
        </span>
      )}
    </div>
  );
}

/**
 * Interactive Personal Archive scrapbook trigger card.
 * Emerges diagonally from the bottom-right corner on tablet/desktop (~45–50% visible
 * at a ~14deg counterclockwise angle without any external label), or sits inline below
 * introduction content on mobile.
 */
function ArchiveCardTrigger({ card, onOpen, variant = 'corner' }) {
  const isCorner = variant === 'corner';

  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label="Open Tarun's Personal Archive card"
      className="group pointer-events-auto relative cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
    >
      <img
        src={card.src}
        width={card.width}
        height={card.height}
        alt={card.alt}
        decoding="async"
        draggable={false}
        className={`archive-card-motion block h-auto object-contain select-none transition-all duration-300 ease-out drop-shadow-[0_12px_24px_rgba(23,23,23,0.18)] group-hover:drop-shadow-[0_22px_36px_rgba(23,23,23,0.26)] ${
          isCorner
            ? 'w-[175px] lg:w-[245px] xl:w-[300px] 2xl:w-[330px] -rotate-[14deg] translate-x-[14%] translate-y-[19%] group-hover:-rotate-[9deg] group-hover:translate-x-[10%] group-hover:translate-y-[13%]'
            : 'w-[215px] sm:w-[240px] -rotate-[8deg] group-hover:-rotate-[4deg] group-hover:-translate-y-1.5'
        }`}
      />
    </button>
  );
}

/**
 * Editorial About Me section featuring Tarun's portrait on the left,
 * a single-line bold italic introduction with a fluid `Tarun.` word, Resume button,
 * right-side halftone hands background, and tucked-in Personal Archive scrapbook card.
 */
export default function AboutPage() {
  const { portrait, heading, paragraphs, resume, archiveCard, hindiSignature } =
    ABOUT_CONTENT;
  const introBlockRef = useRef(null);
  const [archiveOpen, setArchiveOpen] = useState(false);

  return (
    <main className="route-enter relative min-h-dvh w-full bg-paper text-ink overflow-x-clip flex flex-col pt-[76px]">
      <EditorialBackgroundDetails />

      <HindiSignature signature={hindiSignature} />

      <HalftoneHands
        avoidRef={introBlockRef}
        className="about-hands-mask absolute bottom-0 left-0 right-0 h-[190px] opacity-45 md:opacity-100 md:top-[68px] md:h-auto md:left-[39%] lg:left-[40%] z-[1]"
      />

      {/* Desktop & tablet bottom-right scrapbook card layer (behind main intro text z-10) */}
      <div className="pointer-events-none hidden md:flex absolute inset-0 overflow-hidden items-end justify-end z-[5]">
        <ArchiveCardTrigger
          card={archiveCard}
          onOpen={() => setArchiveOpen(true)}
          variant="corner"
        />
      </div>

      <section
        aria-label="About Tarun"
        className="pointer-events-none relative z-10 flex-1 w-full mx-auto max-w-[1400px] px-6 sm:px-10 lg:px-14 pb-10 sm:pb-12 md:pb-2 flex items-stretch"
      >
        <div className="w-full grid grid-cols-1 md:grid-cols-[43fr_57fr] items-center gap-8 sm:gap-10 md:gap-8 lg:gap-12 xl:gap-16">
          {/* Left column — Approved Personal Portrait anchored ~8px above bottom edge */}
          <div className="pointer-events-auto relative z-20 md:self-end flex items-end justify-center md:justify-start">
            <img
              src={portrait.src}
              width={portrait.width}
              height={portrait.height}
              alt={portrait.alt}
              decoding="async"
              draggable={false}
              className="about-portrait-enter about-portrait-img block object-contain object-bottom select-none"
            />
          </div>

          {/* Right column — Single-Line Heading, Two-Paragraph Introduction & Resume Button */}
          <div className="relative z-10 md:self-center flex flex-col justify-center items-start text-left md:pb-12">
            <div ref={introBlockRef} className="pointer-events-auto w-fit max-w-full">
              <h1 className="about-heading-enter font-display font-extrabold italic tracking-[-0.03em] leading-[1.04] whitespace-nowrap text-[clamp(1.85rem,7.8vw,3.1rem)] md:text-[clamp(2.1rem,3.45vw,3.05rem)] lg:text-[clamp(2.75rem,3.95vw,3.95rem)] xl:text-[clamp(3.65rem,4.45vw,4.45rem)] text-ink pr-2">
                <span>{heading.prefix}</span>{' '}
                <FluidWord text={heading.name} className="text-accent pr-1.5">
                  <HandDrawnUnderline />
                </FluidWord>
              </h1>

              <div className="mt-7 sm:mt-8 lg:mt-10 max-w-[52ch] space-y-5 font-sans text-[1.03rem] sm:text-[1.1rem] lg:text-[1.1875rem] leading-[1.72] text-ink/85">
                {paragraphs.map((paragraph, index) => (
                  <p
                    key={index}
                    className={index === 0 ? 'about-copy-1' : 'about-copy-2'}
                  >
                    {paragraph}
                  </p>
                ))}
              </div>

              <ResumeButton resume={resume} />
            </div>

            {/* Mobile-only archive card placement below intro content (no overlap/overflow) */}
            <div className="md:hidden w-full mt-9 pt-2 flex justify-center">
              <ArchiveCardTrigger
                card={archiveCard}
                onOpen={() => setArchiveOpen(true)}
                variant="inline"
              />
            </div>
          </div>
        </div>
      </section>

      <PersonalArchiveModal
        isOpen={archiveOpen}
        card={archiveCard}
        onClose={() => setArchiveOpen(false)}
      />
    </main>
  );
}
