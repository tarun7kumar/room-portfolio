import { useEffect, useState } from 'react';
import { useMusic } from '../context/MusicContext.jsx';

const EQUALIZER_BARS = [
  { delay: '0ms', duration: '680ms', heightClass: 'h-3' },
  { delay: '160ms', duration: '820ms', heightClass: 'h-4' },
  { delay: '300ms', duration: '740ms', heightClass: 'h-2.5' },
  { delay: '110ms', duration: '790ms', heightClass: 'h-3.5' },
];

/**
 * Compact circular floating mini music player anchored to the bottom-right corner.
 * Reopens the shared root iPod interface on click without affecting navbar mute control
 * or interrupting active playback.
 */
export default function FloatingMusicIndicator() {
  const {
    currentTrack,
    isPlaying,
    isMuted,
    isPlayerOpen,
    openPlayer,
  } = useMusic();

  const shouldShow = Boolean(currentTrack) && !isPlayerOpen;
  const [rendered, setRendered] = useState(shouldShow);
  const [isVisible, setIsVisible] = useState(shouldShow);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [artworkError, setArtworkError] = useState(false);

  useEffect(() => {
    setArtworkError(false);
  }, [currentTrack?.id, currentTrack?.artworkUrl]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = () => setReducedMotion(mq.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  useEffect(() => {
    if (shouldShow) {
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
      reducedMotion ? 0 : 200
    );
    return () => window.clearTimeout(timer);
  }, [shouldShow, reducedMotion, rendered]);

  if (!rendered || !currentTrack) return null;

  const hasArtwork = Boolean(currentTrack.artworkUrl) && !artworkError;
  const statusText = isPlaying
    ? isMuted
      ? 'playing (muted)'
      : 'playing'
    : 'paused';

  return (
    <button
      type="button"
      onClick={openPlayer}
      aria-label={`Open iPod player — ${currentTrack.title} (${statusText})`}
      title={`${currentTrack.title} — ${currentTrack.artist} · Open iPod`}
      className={`floating-music-pos floating-music-motion fixed z-40 w-[52px] h-[52px] rounded-full overflow-hidden flex items-center justify-center bg-ink text-paper border shadow-[0_10px_28px_rgba(23,23,23,0.28),0_2px_8px_rgba(23,23,23,0.16)] cursor-pointer select-none transition-[opacity,transform,border-color,box-shadow] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-105 hover:shadow-[0_14px_32px_rgba(23,23,23,0.34)] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
        isPlaying && !isMuted
          ? 'border-accent/85'
          : 'border-paper/80 hover:border-accent/85'
      } ${
        isVisible
          ? 'opacity-100 scale-100 translate-y-0 pointer-events-auto'
          : 'opacity-0 scale-90 translate-y-2 pointer-events-none'
      }`}
    >
      {/* Album artwork thumbnail or editorial fallback disc */}
      {hasArtwork ? (
        <img
          src={currentTrack.artworkUrl}
          alt=""
          aria-hidden="true"
          onError={() => setArtworkError(true)}
          className="absolute inset-0 w-full h-full object-cover"
        />
      ) : (
        <span
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_30%_25%,#2d2a26_0%,#171717_72%)] flex items-center justify-center"
        >
          <span className="w-7 h-7 rounded-full border border-paper/15 flex items-center justify-center">
            <span className="w-2 h-2 rounded-full bg-accent/60" />
          </span>
        </span>
      )}

      {/* Subtle contrast scrim so equalizer/pause marks read cleanly over any cover */}
      <span
        aria-hidden="true"
        className={`absolute inset-0 transition-colors duration-200 ${
          isPlaying ? 'bg-ink/42' : 'bg-ink/55'
        }`}
      />

      {/* Active equalizer waves when playing, static pause bars when paused */}
      <span
        aria-hidden="true"
        className="relative z-10 flex items-end justify-center gap-[3px] h-4"
      >
        {isPlaying ? (
          EQUALIZER_BARS.map((bar, idx) => (
            <span
              key={idx}
              style={{
                animationDelay: bar.delay,
                animationDuration: bar.duration,
              }}
              className={`music-wave-bar w-[2.5px] rounded-full ${bar.heightClass} ${
                isMuted ? 'bg-paper/75' : 'bg-accent'
              }`}
            />
          ))
        ) : (
          <span className="flex items-center justify-center gap-[3.5px] h-4">
            <span className="w-[3px] h-3 rounded-[1px] bg-paper/95" />
            <span className="w-[3px] h-3 rounded-[1px] bg-paper/95" />
          </span>
        )}
      </span>
    </button>
  );
}
