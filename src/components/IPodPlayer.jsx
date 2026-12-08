import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useMusic } from '../context/MusicContext.jsx';

function formatTime(seconds) {
  const safe = Math.max(0, Math.floor(seconds || 0));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function BatteryIndicator({ level, backlight }) {
  const stroke = backlight ? '#0a3667' : '#4a4a4a';
  return (
    <div
      aria-hidden="true"
      className="relative flex items-center gap-[1px] p-[1px] rounded-[2px]"
      style={{ width: 19, height: 10, border: `1px solid ${stroke}` }}
    >
      {[0, 1, 2, 3].map((i) => (
        <div
          key={i}
          className="flex-1 h-full transition-colors duration-200"
          style={{ backgroundColor: i < level ? stroke : 'transparent' }}
        />
      ))}
      <div
        className="absolute -right-[3px] top-1/2 -translate-y-1/2 w-[2px] h-[4px] rounded-r-[1px]"
        style={{ backgroundColor: stroke }}
      />
    </div>
  );
}

/**
 * First-generation classic white iPod (2001) click-wheel interface.
 * Driven strictly by root-level MusicContext so track state, queue, UI menu,
 * and playback progress survive modal close/reopen and route changes.
 */
export default function IPodPlayer({ onRequestClose }) {
  const {
    ownerName,
    tracks,
    currentTrackIndex,
    currentTrack,
    isPlaying,
    isBuffering,
    isMuted,
    playerReady,
    playerError,
    currentTime,
    duration,
    shuffle,
    repeat,
    menuPath,
    setMenuPath,
    selectedIndex,
    setSelectedIndex,
    backlight,
    setBacklight,
    backlightAutoEnabled,
    setBacklightAutoEnabled,
    lcdFilter,
    setLcdFilter,
    bootComplete,
    setBootComplete,
    playTrack,
    togglePlayPause,
    nextTrack,
    prevTrack,
    seekTo,
    shufflePlay,
    toggleShuffle,
    cycleRepeat,
    addLocalAudioFiles,
    addYouTubeTrack,
  } = useMusic();

  const [batteryLevel, setBatteryLevel] = useState(3);
  const [showUrlPrompt, setShowUrlPrompt] = useState(false);
  const [urlInput, setUrlInput] = useState('');
  const [urlError, setUrlError] = useState('');
  const [showArtworkView, setShowArtworkView] = useState(false);

  const chassisRef = useRef(null);
  const scrollListRef = useRef(null);
  const wheelRef = useRef(null);
  const fileInputRef = useRef(null);
  const isDraggingRef = useRef(false);
  const lastAngleRef = useRef(0);
  const backlightTimeoutRef = useRef(null);

  const resetBacklightTimer = useCallback(() => {
    if (!backlightAutoEnabled) return;
    setBacklight(true);
    if (backlightTimeoutRef.current) {
      window.clearTimeout(backlightTimeoutRef.current);
    }
    backlightTimeoutRef.current = window.setTimeout(() => {
      setBacklight(false);
    }, 30000);
  }, [backlightAutoEnabled, setBacklight]);

  // Fast tactile boot transition only on very first open
  useEffect(() => {
    if (bootComplete) return undefined;
    const timer = window.setTimeout(() => {
      setBootComplete(true);
      setBacklight(true);
      setBacklightAutoEnabled(true);
    }, 420);
    return () => window.clearTimeout(timer);
  }, [bootComplete, setBootComplete, setBacklight, setBacklightAutoEnabled]);

  useEffect(() => {
    return () => {
      if (backlightTimeoutRef.current) {
        window.clearTimeout(backlightTimeoutRef.current);
      }
    };
  }, []);

  // Gentle battery indicator pulse while open
  useEffect(() => {
    const id = window.setInterval(() => {
      setBatteryLevel((prev) => (prev >= 4 ? 1 : prev + 1));
    }, 1800);
    return () => window.clearInterval(id);
  }, []);

  const navigateTo = useCallback(
    (nextPath) => {
      setMenuPath(nextPath);
      setSelectedIndex(0);
    },
    [setMenuPath, setSelectedIndex]
  );

  const artistsList = useMemo(() => {
    const set = new Set();
    tracks.forEach((t) => {
      if (t.artist && t.artist.trim()) set.add(t.artist.trim());
    });
    return Array.from(set).sort((a, b) =>
      a.localeCompare(b, undefined, { sensitivity: 'base' })
    );
  }, [tracks]);

  const tracksByArtist = useMemo(() => {
    const map = {};
    tracks.forEach((track, index) => {
      const artist = track.artist?.trim() || 'Unknown Artist';
      if (!map[artist]) map[artist] = [];
      map[artist].push({ track, index });
    });
    return map;
  }, [tracks]);

  const triggerFilePicker = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const openUrlDialog = useCallback(() => {
    setUrlError('');
    setShowUrlPrompt(true);
  }, []);

  const menuStructure = useMemo(() => {
    const structure = {
      main: [
        { label: 'Music', action: () => navigateTo(['main', 'music']) },
        { label: 'Shuffle Songs', action: shufflePlay },
        { label: 'Settings', action: () => navigateTo(['main', 'settings']) },
        {
          label: 'Backlight',
          action: () => {
            const next = !backlight;
            setBacklight(next);
            setBacklightAutoEnabled(next);
          },
        },
        ...(currentTrack
          ? [{ label: 'Now Playing', action: () => navigateTo(['nowplaying']) }]
          : []),
      ],
      music: [
        {
          label: `All Songs (${tracks.length})`,
          action: () => navigateTo(['main', 'music', 'allsongs']),
        },
        {
          label: `Artists (${artistsList.length})`,
          action: () => navigateTo(['main', 'music', 'artists']),
        },
        { label: '+ Load Audio File...', action: triggerFilePicker },
        { label: '+ Add YouTube Link...', action: openUrlDialog },
      ],
      settings: [
        { label: `Shuffle: ${shuffle ? 'On' : 'Off'}`, action: toggleShuffle },
        {
          label: `Repeat: ${
            repeat === 'off' ? 'Off' : repeat === 'one' ? 'One' : 'All'
          }`,
          action: cycleRepeat,
        },
        {
          label: `Backlight: ${backlight ? 'On' : 'Off'}`,
          action: () => {
            const next = !backlight;
            setBacklight(next);
            setBacklightAutoEnabled(next);
          },
        },
        {
          label: `LCD Filter: ${lcdFilter ? 'On' : 'Off'}`,
          action: () => setLcdFilter((prev) => !prev),
        },
      ],
      allsongs:
        tracks.length > 0
          ? tracks.map((track, idx) => ({
              label: track.title,
              action: () => playTrack(idx),
            }))
          : [
              { label: '+ Load Audio File...', action: triggerFilePicker },
              { label: '+ Add YouTube Link...', action: openUrlDialog },
            ],
      artists:
        artistsList.length > 0
          ? artistsList.map((artist) => ({
              label: artist,
              action: () =>
                navigateTo(['main', 'music', 'artists', `artist-${artist}`]),
            }))
          : [{ label: 'No artists yet', action: () => {} }],
      nowplaying: [],
    };

    artistsList.forEach((artist) => {
      const key = `artist-${artist}`;
      const entries = tracksByArtist[artist] || [];
      structure[key] = entries.map(({ index }) => ({
        label: tracks[index].title,
        action: () => playTrack(index),
      }));
    });

    return structure;
  }, [
    navigateTo,
    shufflePlay,
    backlight,
    setBacklight,
    setBacklightAutoEnabled,
    currentTrack,
    tracks,
    artistsList,
    triggerFilePicker,
    openUrlDialog,
    shuffle,
    toggleShuffle,
    repeat,
    cycleRepeat,
    lcdFilter,
    setLcdFilter,
    playTrack,
    tracksByArtist,
  ]);

  const currentMenuKey = menuPath[menuPath.length - 1] || 'main';
  const currentMenuItems = menuStructure[currentMenuKey] || [];
  const isPlayingMode = currentMenuKey === 'nowplaying';
  const safeSelectedIndex = Math.min(
    selectedIndex,
    Math.max(0, currentMenuItems.length - 1)
  );

  // Keep selected menu row scrolled into view
  useEffect(() => {
    if (scrollListRef.current) {
      const row = scrollListRef.current.children[safeSelectedIndex];
      if (row) {
        row.scrollIntoView({ block: 'nearest' });
      }
    }
  }, [safeSelectedIndex, currentMenuKey]);

  const handleCenterPress = useCallback(() => {
    resetBacklightTimer();
    if (isPlayingMode) {
      if (currentTrack?.artworkUrl) {
        setShowArtworkView((prev) => !prev);
      } else {
        togglePlayPause();
      }
      return;
    }
    const item = currentMenuItems[safeSelectedIndex];
    if (item?.action) item.action();
  }, [
    resetBacklightTimer,
    isPlayingMode,
    currentTrack,
    togglePlayPause,
    currentMenuItems,
    safeSelectedIndex,
  ]);

  const handleMenuPress = useCallback(() => {
    resetBacklightTimer();
    if (showUrlPrompt) {
      setShowUrlPrompt(false);
      return;
    }
    if (isPlayingMode) {
      navigateTo(['main', 'music', 'allsongs']);
      return;
    }
    if (menuPath.length > 1) {
      setMenuPath(menuPath.slice(0, -1));
      setSelectedIndex(0);
    } else if (currentTrack) {
      navigateTo(['nowplaying']);
    }
  }, [
    resetBacklightTimer,
    showUrlPrompt,
    isPlayingMode,
    navigateTo,
    menuPath,
    setMenuPath,
    setSelectedIndex,
    currentTrack,
  ]);

  const handleScrollUp = useCallback(() => {
    if (isPlayingMode) return;
    resetBacklightTimer();
    setSelectedIndex((prev) => Math.max(0, prev - 1));
  }, [isPlayingMode, resetBacklightTimer, setSelectedIndex]);

  const handleScrollDown = useCallback(() => {
    if (isPlayingMode) return;
    resetBacklightTimer();
    setSelectedIndex((prev) =>
      Math.min(Math.max(0, currentMenuItems.length - 1), prev + 1)
    );
  }, [
    isPlayingMode,
    resetBacklightTimer,
    setSelectedIndex,
    currentMenuItems.length,
  ]);

  const handleWheelRotate = useCallback(
    (delta) => {
      resetBacklightTimer();
      if (isPlayingMode) {
        if (duration > 0) {
          const offset = delta > 0 ? 5 : -5;
          seekTo(currentTime + offset);
        }
        return;
      }
      if (delta > 0) handleScrollDown();
      else handleScrollUp();
    },
    [
      resetBacklightTimer,
      isPlayingMode,
      duration,
      seekTo,
      currentTime,
      handleScrollDown,
      handleScrollUp,
    ]
  );

  // Scoped keyboard shortcuts: ignore input fields and allow Close button / modal Escape
  useEffect(() => {
    const onKeyDown = (e) => {
      const target = e.target;
      const isEditable =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement ||
        target?.isContentEditable;

      if (isEditable || showUrlPrompt) return;

      // Do not hijack Enter/Space when a non-wheel button (like modal Close) is focused
      if (
        (e.key === 'Enter' || e.key === ' ') &&
        target instanceof HTMLButtonElement &&
        chassisRef.current &&
        !chassisRef.current.contains(target)
      ) {
        return;
      }

      switch (e.key) {
        case 'ArrowLeft':
          e.preventDefault();
          if (isPlayingMode) prevTrack();
          else handleScrollUp();
          break;
        case 'ArrowRight':
          e.preventDefault();
          if (isPlayingMode) nextTrack();
          else handleScrollDown();
          break;
        case 'ArrowUp':
          e.preventDefault();
          if (!isPlayingMode) handleScrollUp();
          break;
        case 'ArrowDown':
          e.preventDefault();
          if (!isPlayingMode) handleScrollDown();
          break;
        case ' ':
          if (isPlayingMode) {
            e.preventDefault();
            resetBacklightTimer();
            togglePlayPause();
          }
          break;
        case 'Enter':
          e.preventDefault();
          handleCenterPress();
          break;
        case 'Escape':
          // Let modal Escape close the overlay cleanly
          onRequestClose?.();
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    showUrlPrompt,
    isPlayingMode,
    prevTrack,
    nextTrack,
    handleScrollUp,
    handleScrollDown,
    resetBacklightTimer,
    togglePlayPause,
    handleCenterPress,
    onRequestClose,
  ]);

  // Circular click-wheel drag tracking (mouse & touch inside modal only)
  const handleWheelPointerDown = useCallback(
    (e) => {
      if (e.target instanceof HTMLButtonElement) return;
      resetBacklightTimer();
      const wheel = wheelRef.current;
      if (!wheel) return;

      isDraggingRef.current = true;
      const rect = wheel.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      lastAngleRef.current = Math.atan2(e.clientY - cy, e.clientX - cx);

      const onMove = (ev) => {
        if (!isDraggingRef.current || !wheelRef.current) return;
        const r = wheelRef.current.getBoundingClientRect();
        const x = r.left + r.width / 2;
        const y = r.top + r.height / 2;
        const angle = Math.atan2(ev.clientY - y, ev.clientX - x);
        let delta = angle - lastAngleRef.current;
        if (delta > Math.PI) delta -= 2 * Math.PI;
        if (delta < -Math.PI) delta += 2 * Math.PI;
        if (Math.abs(delta) > 0.14) {
          handleWheelRotate(delta);
          lastAngleRef.current = angle;
        }
      };

      const onUp = () => {
        isDraggingRef.current = false;
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('pointercancel', onUp);
      };

      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onUp);
    },
    [resetBacklightTimer, handleWheelRotate]
  );

  const handleUrlSubmit = async (e) => {
    e.preventDefault();
    const result = await addYouTubeTrack(urlInput);
    if (!result?.ok) {
      setUrlError(result?.error || 'Enter a valid YouTube link or video ID');
      return;
    }
    setUrlInput('');
    setUrlError('');
    setShowUrlPrompt(false);
  };

  const screenText = backlight ? '#0a3667' : '#2a2a2a';
  const screenBg = backlight ? '#c5e0f5' : '#9ca49c';
  const screenBorder = backlight ? '#0a3667' : '#4a4a4a';
  const progressPct =
    duration > 0 ? Math.min(100, Math.max(0, (currentTime / duration) * 100)) : 0;

  const headerTitle = isPlayingMode
    ? 'Now Playing'
    : currentMenuKey === 'main'
      ? `${ownerName}'s iPod`
      : currentMenuKey === 'music'
        ? 'Music'
        : currentMenuKey === 'allsongs'
          ? 'All Songs'
          : currentMenuKey === 'artists'
            ? 'Artists'
            : currentMenuKey.startsWith('artist-')
              ? currentMenuKey.replace('artist-', '')
              : currentMenuKey === 'settings'
                ? 'Settings'
                : 'iPod';

  return (
    <div ref={chassisRef} className="flex flex-col items-center">
      {/* Hidden local file loader for testing/session tracks */}
      <input
        ref={fileInputRef}
        type="file"
        accept="audio/*"
        multiple
        className="hidden"
        onChange={(e) => {
          addLocalAudioFiles(e.target.files);
          e.target.value = '';
        }}
      />

      {/* First-Gen White Classic iPod Hardware Body (scaled cleanly for prominence) */}
      <div
        className="relative flex flex-col justify-between select-none"
        style={{
          width: 248,
          height: 416,
          background: 'linear-gradient(145deg, #ffffff, #f2f1ed)',
          borderRadius: 24,
          padding: 18,
          gap: 18,
          boxShadow: `
            0 0 0 1px rgba(23, 23, 23, 0.14),
            inset 0 1px 0 rgba(255, 255, 255, 0.9),
            0 20px 45px -10px rgba(0, 0, 0, 0.35),
            0 8px 18px rgba(0, 0, 0, 0.18)
          `,
        }}
      >
        {/* Subtle polycarbonate sheen */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 right-0 h-1/2 rounded-t-[24px]"
          style={{
            background:
              'linear-gradient(to bottom, rgba(255,255,255,0.45), rgba(255,255,255,0))',
          }}
        />

        {/* Monochrome LCD Display */}
        <div
          className="relative w-full overflow-hidden"
          style={{
            height: 164,
            borderRadius: 9,
            border: '1.5px solid #8a8a86',
            background: backlight
              ? 'linear-gradient(to bottom, #d1e8fa, #e0f0fc)'
              : 'linear-gradient(to bottom, #a0a8a0, #b8c0b8)',
          }}
        >
          {/* Boot Splash */}
          <div
            className="pointer-events-none absolute inset-0 z-30 flex flex-col items-center justify-center transition-opacity duration-300"
            style={{
              opacity: bootComplete ? 0 : 1,
              color: screenText,
              backgroundColor: screenBg,
            }}
          >
            <span className="font-display font-bold text-lg tracking-tight">
              {ownerName}&apos;s iPod
            </span>
          </div>

          {/* LCD Inner Shadow & Optional Subtle Scanlines */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-40 rounded-[7px]"
            style={{
              boxShadow:
                'inset 0 1px 4px rgba(0,0,0,0.16), inset 0 0 8px rgba(0,0,0,0.08)',
            }}
          />
          {lcdFilter && (
            <>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-30"
                style={{
                  background:
                    'repeating-linear-gradient(0deg, rgba(0,0,0,0.05) 0px, transparent 1px, transparent 2px)',
                }}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-0 left-0 right-0 h-[28%] z-30"
                style={{
                  background:
                    'linear-gradient(to bottom, rgba(255,255,255,0.22), transparent)',
                }}
              />
            </>
          )}

          {/* Main LCD Contents */}
          <div
            className="relative z-20 w-full h-full flex flex-col font-sans text-[11px] transition-opacity duration-300"
            style={{
              backgroundColor: screenBg,
              color: screenText,
              opacity: bootComplete ? 1 : 0,
            }}
          >
            {/* Status Bar */}
            <div
              className="shrink-0 h-[22px] px-2 flex items-center justify-between"
              style={{ borderBottom: `1px solid ${screenBorder}` }}
            >
              <div className="w-5 flex items-center">
                {isPlaying ? (
                  <svg width="8" height="8" viewBox="0 0 8 8" fill={screenText}>
                    <polygon points="0,0 8,4 0,8" />
                  </svg>
                ) : (
                  <svg width="8" height="8" viewBox="0 0 8 8" fill={screenText}>
                    <rect x="0" y="0" width="2.8" height="8" />
                    <rect x="4.8" y="0" width="2.8" height="8" />
                  </svg>
                )}
              </div>

              <span className="flex-1 text-center font-semibold text-[11px] truncate px-1">
                {headerTitle}
              </span>

              <div className="w-6 flex justify-end">
                <BatteryIndicator level={batteryLevel} backlight={backlight} />
              </div>
            </div>

            {/* Body: Now Playing vs Scrollable Menu */}
            {isPlayingMode && currentTrack ? (
              <div className="flex-1 min-h-0 flex flex-col justify-between p-2.5">
                <div className="flex items-center justify-between text-[9.5px] opacity-80 font-mono">
                  <span>
                    {currentTrackIndex + 1} of {tracks.length}
                  </span>
                  <span>
                    {isMuted ? 'MUTE ' : ''}
                    {shuffle ? 'SHF ' : ''}
                    {repeat !== 'off' ? `RPT:${repeat.toUpperCase()}` : ''}
                  </span>
                </div>

                {playerError ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-center px-2 py-1 gap-1.5">
                    <span className="font-mono text-[9.5px] font-bold uppercase tracking-wider px-1.5 py-0.5 border" style={{ borderColor: screenBorder }}>
                      Playback Error
                    </span>
                    <p className="text-[10.5px] leading-snug font-medium">
                      {playerError}
                    </p>
                  </div>
                ) : (
                  <div className="flex items-center gap-2.5 my-auto py-1">
                    {currentTrack.artworkUrl && (
                      <img
                        src={currentTrack.artworkUrl}
                        alt={currentTrack.title}
                        className="w-11 h-11 rounded-[4px] object-cover shrink-0 border"
                        style={{ borderColor: screenBorder }}
                      />
                    )}
                    <div
                      className={`min-w-0 flex-1 ${
                        currentTrack.artworkUrl
                          ? 'text-left'
                          : 'text-center px-1'
                      }`}
                    >
                      <p className="font-bold text-[12.5px] leading-tight truncate">
                        {currentTrack.title}
                      </p>
                      <p className="text-[11px] opacity-80 truncate mt-0.5">
                        {currentTrack.artist || 'Unknown Artist'}
                      </p>
                      {currentTrack.album && showArtworkView && (
                        <p className="text-[9.5px] opacity-70 truncate mt-0.5">
                          {currentTrack.album}
                        </p>
                      )}
                    </div>
                  </div>
                )}

                <div>
                  <div
                    className="w-full h-[8px] rounded-[4px] overflow-hidden relative"
                    style={{ border: `1px solid ${screenBorder}` }}
                  >
                    <div
                      className="h-full transition-[width] duration-150 ease-linear"
                      style={{
                        width: `${progressPct}%`,
                        backgroundColor: screenBorder,
                      }}
                    />
                  </div>
                  <div className="flex justify-between mt-1 font-mono text-[9.5px]">
                    <span>
                      {isBuffering && !isPlaying && !playerError
                        ? 'Loading...'
                        : formatTime(currentTime)}
                    </span>
                    <span>
                      {playerReady && duration > 0
                        ? `-${formatTime(Math.max(0, duration - currentTime))}`
                        : '--:--'}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div
                ref={scrollListRef}
                className="ipod-menu-scroll flex-1 min-h-0 overflow-y-auto overflow-x-hidden"
              >
                {currentMenuItems.map((item, idx) => {
                  const isSelected = idx === safeSelectedIndex;
                  return (
                    <button
                      key={`${currentMenuKey}-${item.label}-${idx}`}
                      type="button"
                      onClick={() => {
                        resetBacklightTimer();
                        setSelectedIndex(idx);
                        item.action();
                      }}
                      onMouseEnter={() => setSelectedIndex(idx)}
                      className="w-full text-left px-2.5 py-[5px] text-[12px] font-medium flex items-center justify-between gap-2 cursor-pointer border-0 truncate"
                      style={{
                        backgroundColor: isSelected
                          ? screenBorder
                          : 'transparent',
                        color: isSelected
                          ? backlight
                            ? '#c5e0f5'
                            : '#d8e0d8'
                          : screenText,
                      }}
                    >
                      <span className="truncate">{item.label}</span>
                      <span aria-hidden="true" className="text-[10px] shrink-0">
                        ›
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Classic Mechanical Click Wheel */}
        <div
          ref={wheelRef}
          onPointerDown={handleWheelPointerDown}
          className="relative self-center flex items-center justify-center rounded-full"
          style={{
            width: 196,
            height: 196,
            background: 'linear-gradient(145deg, #e9e8e4, #d1d0cb)',
            boxShadow: `
              inset 0 0 0 1px rgba(255,255,255,0.6),
              inset 0 2px 5px rgba(0,0,0,0.1),
              0 3px 10px rgba(0,0,0,0.14)
            `,
          }}
        >
          {/* Conic metallic wheel sheen */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-full"
            style={{
              background:
                'conic-gradient(from 0deg, rgba(255,255,255,0.32) 0deg, transparent 90deg, rgba(0,0,0,0.08) 180deg, transparent 270deg, rgba(255,255,255,0.32) 360deg)',
            }}
          />

          {/* Top: MENU */}
          <button
            type="button"
            onClick={handleMenuPress}
            aria-label="iPod Menu / Back"
            className="absolute top-3.5 left-1/2 -translate-x-1/2 bg-transparent border-0 px-3 py-1 cursor-pointer text-[#595956] hover:text-[#171717] transition-colors font-sans font-bold text-[10px] tracking-[0.12em]"
          >
            MENU
          </button>

          {/* Right: Forward / Next */}
          <button
            type="button"
            onClick={() => {
              resetBacklightTimer();
              if (isPlayingMode) nextTrack();
              else handleScrollDown();
            }}
            aria-label={isPlayingMode ? 'Next track' : 'Scroll down'}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 bg-transparent border-0 p-2 cursor-pointer text-[#595956] hover:text-[#171717] transition-colors"
          >
            <svg width="13" height="13" viewBox="0 0 16 16" fill="currentColor">
              <polygon points="0,2 6,8 0,14" />
              <polygon points="6,2 12,8 6,14" />
              <rect x="13" y="2" width="2" height="12" />
            </svg>
          </button>

          {/* Bottom: Play / Pause */}
          <button
            type="button"
            onClick={() => {
              resetBacklightTimer();
              if (!currentTrack) {
                triggerFilePicker();
                return;
              }
              if (!isPlayingMode) {
                setMenuPath(['nowplaying']);
                setSelectedIndex(0);
              }
              togglePlayPause();
            }}
            aria-label={isPlaying ? 'Pause' : 'Play'}
            className="absolute bottom-3.5 left-1/2 -translate-x-1/2 bg-transparent border-0 p-2 cursor-pointer text-[#595956] hover:text-[#171717] transition-colors"
          >
            {isPlaying ? (
              <svg width="13" height="13" viewBox="0 0 16 16" fill="currentColor">
                <rect x="3" y="2" width="4" height="12" />
                <rect x="9" y="2" width="4" height="12" />
              </svg>
            ) : (
              <svg width="13" height="13" viewBox="0 0 16 16" fill="currentColor">
                <polygon points="4,2 14,8 4,14" />
              </svg>
            )}
          </button>

          {/* Left: Previous / Scroll Up */}
          <button
            type="button"
            onClick={() => {
              resetBacklightTimer();
              if (isPlayingMode) prevTrack();
              else handleScrollUp();
            }}
            aria-label={isPlayingMode ? 'Previous track' : 'Scroll up'}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 bg-transparent border-0 p-2 cursor-pointer text-[#595956] hover:text-[#171717] transition-colors"
          >
            <svg width="13" height="13" viewBox="0 0 16 16" fill="currentColor">
              <rect x="1" y="2" width="2" height="12" />
              <polygon points="10,2 4,8 10,14" />
              <polygon points="16,2 10,8 16,14" />
            </svg>
          </button>

          {/* Center Tactile Select Button */}
          <button
            type="button"
            onClick={handleCenterPress}
            aria-label="Select item"
            className="relative rounded-full border-0 cursor-pointer transition-transform active:scale-95"
            style={{
              width: 68,
              height: 68,
              background: 'linear-gradient(145deg, #ffffff, #ededeb)',
              boxShadow:
                '0 0 0 1px rgba(0,0,0,0.12), 0 2px 5px rgba(0,0,0,0.18), inset 0 1px 0 rgba(255,255,255,0.9)',
            }}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-[10%] left-[10%] right-[10%] h-[40%] rounded-full"
              style={{
                background:
                  'linear-gradient(to bottom, rgba(255,255,255,0.65), transparent)',
              }}
            />
          </button>
        </div>
      </div>

      {/* Inline session YouTube URL prompt when user selects "+ Add YouTube Link..." */}
      {showUrlPrompt && (
        <form
          onSubmit={handleUrlSubmit}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              e.stopPropagation();
              setShowUrlPrompt(false);
            }
          }}
          className="mt-4 w-[280px] rounded-xl bg-surface border-2 border-ink p-3 shadow-[4px_4px_0px_#171717] flex flex-col gap-2"
        >
          <label
            htmlFor="ipod-yt-url"
            className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted"
          >
            Queue YouTube Track URL
          </label>
          <input
            id="ipod-yt-url"
            type="text"
            autoFocus
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="https://youtube.com/watch?v=..."
            className="w-full rounded-md border border-ink/30 bg-paper px-2.5 py-1.5 font-sans text-xs text-ink focus:outline-2 focus:outline-accent"
          />
          {urlError && (
            <p className="font-mono text-[10px] text-accent">{urlError}</p>
          )}
          <div className="flex justify-end gap-2 pt-0.5">
            <button
              type="button"
              onClick={() => setShowUrlPrompt(false)}
              className="px-2.5 py-1 font-mono text-[10px] uppercase border border-concrete text-muted hover:text-ink cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-3 py-1 font-mono text-[10px] uppercase bg-ink text-surface hover:bg-accent cursor-pointer"
            >
              Load
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
