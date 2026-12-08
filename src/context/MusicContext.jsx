import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { IPOD_OWNER_NAME, MUSIC_TRACKS } from '../data/music.js';

const MusicContext = createContext(null);

// Preserve any existing global YouTube API callback across callers/reloads
const ytApiWaiters = [];
let ytApiLoading = false;

function loadYouTubeIframeAPI() {
  return new Promise((resolve) => {
    if (typeof window === 'undefined') {
      resolve(false);
      return;
    }

    if (window.YT && typeof window.YT.Player === 'function') {
      resolve(true);
      return;
    }

    ytApiWaiters.push(resolve);

    if (!ytApiLoading) {
      ytApiLoading = true;
      const previousReady = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        if (typeof previousReady === 'function') {
          try {
            previousReady();
          } catch {
            // Preserve without breaking waiters
          }
        }
        while (ytApiWaiters.length > 0) {
          const waiter = ytApiWaiters.shift();
          waiter?.(true);
        }
      };

      const existingScript = document.querySelector(
        'script[src*="youtube.com/iframe_api"]'
      );
      if (!existingScript) {
        const script = document.createElement('script');
        script.src = 'https://www.youtube.com/iframe_api';
        script.async = true;
        script.onerror = () => {
          ytApiLoading = false;
          while (ytApiWaiters.length > 0) {
            const waiter = ytApiWaiters.shift();
            waiter?.(false);
          }
        };
        document.head.appendChild(script);
      }
    }
  });
}

export function extractYouTubeId(input) {
  const trimmed = (input || '').trim();
  if (!trimmed) return null;

  const watchMatch = trimmed.match(/[?&]v=([a-zA-Z0-9_-]{11})/);
  if (watchMatch) return watchMatch[1];

  const shortMatch = trimmed.match(/youtu\.be\/([a-zA-Z0-9_-]{11})/);
  if (shortMatch) return shortMatch[1];

  const embedMatch = trimmed.match(/youtube\.com\/embed\/([a-zA-Z0-9_-]{11})/);
  if (embedMatch) return embedMatch[1];

  const shortsMatch = trimmed.match(
    /youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/
  );
  if (shortsMatch) return shortsMatch[1];

  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
  return null;
}

function mapYouTubeErrorMessage(code) {
  switch (code) {
    case 2:
      return 'Invalid YouTube video ID or parameters.';
    case 5:
      return 'YouTube HTML5 player playback error.';
    case 100:
      return 'Video was not found or is private.';
    case 101:
    case 150:
      return 'Embedding disabled by video owner.';
    default:
      return `Unable to play video (error ${code}).`;
  }
}

/**
 * Root-level persistent music provider.
 * Owns a single persistent HTML5 audio element and a single persistent YouTube
 * IFrame Player outside all route components and modal UI, preserving playback,
 * position, track list, mute state, and volume across routes and modal toggles.
 */
export function MusicProvider({ children }) {
  const [tracks, setTracks] = useState(() => MUSIC_TRACKS);
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(80);
  const [playerReady, setPlayerReady] = useState(false);
  const [playerError, setPlayerError] = useState('');
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState('off'); // 'off' | 'one' | 'all'
  const [isPlayerOpen, setIsPlayerOpen] = useState(false);

  // Persistent iPod UI screen state across modal close/reopen
  const [menuPath, setMenuPath] = useState(() =>
    MUSIC_TRACKS.length > 0 ? ['main', 'music', 'allsongs'] : ['main']
  );
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [backlight, setBacklight] = useState(true);
  const [backlightAutoEnabled, setBacklightAutoEnabled] = useState(true);
  const [lcdFilter, setLcdFilter] = useState(true);
  const [bootComplete, setBootComplete] = useState(false);

  const audioRef = useRef(null);
  const ytSlotRef = useRef(null);
  const ytPlayerRef = useRef(null);
  const ytPollRef = useRef(null);
  const ytInitInFlightRef = useRef(false);
  const blobUrlsRef = useRef([]);
  const shouldPlayOnLoadRef = useRef(false);
  const activeVideoLoadedRef = useRef(null);
  const activeAudioLoadedRef = useRef(null);
  const prevVolumeRef = useRef(80);

  const tracksRef = useRef(tracks);
  tracksRef.current = tracks;
  const indexRef = useRef(currentTrackIndex);
  indexRef.current = currentTrackIndex;
  const shuffleRef = useRef(shuffle);
  shuffleRef.current = shuffle;
  const repeatRef = useRef(repeat);
  repeatRef.current = repeat;
  const isPlayingRef = useRef(isPlaying);
  isPlayingRef.current = isPlaying;
  const isMutedRef = useRef(isMuted);
  isMutedRef.current = isMuted;
  const volumeRef = useRef(volume);
  volumeRef.current = volume;

  const currentTrack = tracks[currentTrackIndex] || null;
  const currentTrackRef = useRef(currentTrack);
  currentTrackRef.current = currentTrack;

  const stopYtPolling = useCallback(() => {
    if (ytPollRef.current !== null) {
      window.clearInterval(ytPollRef.current);
      ytPollRef.current = null;
    }
  }, []);

  const startYtPolling = useCallback(() => {
    stopYtPolling();
    ytPollRef.current = window.setInterval(() => {
      const player = ytPlayerRef.current;
      if (!player) return;
      if (typeof player.getCurrentTime === 'function') {
        const t = player.getCurrentTime();
        if (Number.isFinite(t)) setCurrentTime(t);
      }
      if (typeof player.getDuration === 'function') {
        const d = player.getDuration();
        if (Number.isFinite(d) && d > 0) setDuration(d);
      }
    }, 150);
  }, [stopYtPolling]);

  const syncAudioSettingsToEngines = useCallback(() => {
    const muted = isMutedRef.current;
    const vol = volumeRef.current;

    if (audioRef.current) {
      audioRef.current.muted = muted;
      audioRef.current.volume = Math.max(0, Math.min(1, vol / 100));
    }

    const yt = ytPlayerRef.current;
    if (yt) {
      if (muted && typeof yt.mute === 'function') {
        yt.mute();
      } else if (!muted && typeof yt.unMute === 'function') {
        yt.unMute();
        if (typeof yt.setVolume === 'function') {
          yt.setVolume(vol);
        }
      }
    }
  }, []);

  const advanceTrack = useCallback(
    (direction = 1, autoTriggered = false) => {
      const list = tracksRef.current;
      if (!list.length) return;

      const curr = indexRef.current;
      const rep = repeatRef.current;
      const shuf = shuffleRef.current;

      if (autoTriggered && rep === 'one') {
        const active = list[curr];
        if (active?.audioUrl && audioRef.current) {
          audioRef.current.currentTime = 0;
          syncAudioSettingsToEngines();
          audioRef.current.play().catch(() => {});
          return;
        }
        if (active?.youtubeId && ytPlayerRef.current?.seekTo) {
          ytPlayerRef.current.seekTo(0, true);
          syncAudioSettingsToEngines();
          ytPlayerRef.current.playVideo?.();
          return;
        }
      }

      let nextIndex = curr;
      if (shuf && list.length > 1) {
        while (nextIndex === curr) {
          nextIndex = Math.floor(Math.random() * list.length);
        }
      } else {
        nextIndex = curr + direction;
        if (nextIndex >= list.length) {
          if (rep === 'all' || !autoTriggered) {
            nextIndex = 0;
          } else {
            setIsPlaying(false);
            setIsBuffering(false);
            return;
          }
        } else if (nextIndex < 0) {
          nextIndex = rep === 'all' ? list.length - 1 : 0;
        }
      }

      const nextTrackObj = list[nextIndex];
      setPlayerError('');
      setCurrentTime(0);
      setDuration(0);
      setIsBuffering(true);
      shouldPlayOnLoadRef.current = true;
      setCurrentTrackIndex(nextIndex);

      // Load synchronously on click/advance so browser user-gesture permission is preserved
      if (!autoTriggered && nextTrackObj?.audioUrl && audioRef.current) {
        activeAudioLoadedRef.current = nextTrackObj.audioUrl;
        activeVideoLoadedRef.current = null;
        audioRef.current.pause();
        audioRef.current.src = nextTrackObj.audioUrl;
        audioRef.current.load();
        syncAudioSettingsToEngines();
        shouldPlayOnLoadRef.current = false;
        audioRef.current.play().catch((err) => {
          if (err?.name === 'AbortError') return;
          setIsBuffering(false);
          setPlayerError(
            err?.name === 'NotAllowedError'
              ? 'Press Play to start audio playback.'
              : 'Unable to play this audio file.'
          );
        });
      } else if (
        !autoTriggered &&
        nextTrackObj?.youtubeId &&
        ytPlayerRef.current &&
        typeof ytPlayerRef.current.loadVideoById === 'function'
      ) {
        activeVideoLoadedRef.current = nextTrackObj.youtubeId;
        activeAudioLoadedRef.current = null;
        ytPlayerRef.current.loadVideoById(nextTrackObj.youtubeId);
        syncAudioSettingsToEngines();
        shouldPlayOnLoadRef.current = false;
      }
    },
    [syncAudioSettingsToEngines]
  );

  // Clean up engines and any blob URLs strictly on provider unmount
  useEffect(() => {
    return () => {
      stopYtPolling();
      if (audioRef.current) {
        audioRef.current.pause();
      }
      if (ytPlayerRef.current) {
        try {
          ytPlayerRef.current.destroy();
        } catch {
          // ignore
        }
        ytPlayerRef.current = null;
      }
      blobUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
      blobUrlsRef.current = [];
    };
  }, [stopYtPolling]);

  // Wire single HTML5 <audio> events once (for optional local audio files)
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return undefined;

    const onLoadedMetadata = () => {
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        setDuration(audio.duration);
      }
      setPlayerReady(true);
      setIsBuffering(false);
      syncAudioSettingsToEngines();
      if (shouldPlayOnLoadRef.current) {
        shouldPlayOnLoadRef.current = false;
        audio.play().catch((err) => {
          if (err?.name === 'AbortError') return;
          setPlayerError(
            err?.name === 'NotAllowedError'
              ? 'Press Play to start audio playback.'
              : 'Unable to play this audio file.'
          );
        });
      }
    };

    const onDurationChange = () => {
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        setDuration(audio.duration);
      }
    };

    const onTimeUpdate = () => {
      if (Number.isFinite(audio.currentTime)) setCurrentTime(audio.currentTime);
    };

    const onPlay = () => {
      setIsPlaying(true);
      setIsBuffering(false);
      setPlayerError('');
    };

    const onPause = () => {
      setIsPlaying(false);
    };

    const onError = () => {
      if (!audio.getAttribute('src')) return;
      setIsPlaying(false);
      setIsBuffering(false);
      setPlayerReady(false);
      setPlayerError('Failed to decode audio file.');
    };

    const onEnded = () => advanceTrack(1, true);

    audio.addEventListener('loadedmetadata', onLoadedMetadata);
    audio.addEventListener('durationchange', onDurationChange);
    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('play', onPlay);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('error', onError);
    audio.addEventListener('ended', onEnded);

    return () => {
      audio.removeEventListener('loadedmetadata', onLoadedMetadata);
      audio.removeEventListener('durationchange', onDurationChange);
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('error', onError);
      audio.removeEventListener('ended', onEnded);
    };
  }, [advanceTrack, syncAudioSettingsToEngines]);

  // Initialize or update the SINGLE persistent YouTube player when active track ID changes.
  // NOTE: Intentionally depends on primitive fields (youtubeId / audioUrl), NOT full `currentTrack` object,
  // so async oEmbed metadata enrichment NEVER cancels or recreates the active YouTube player!
  const activeYoutubeId = currentTrack?.youtubeId || null;
  const activeAudioUrl = currentTrack?.audioUrl || null;

  useEffect(() => {
    if (!activeYoutubeId && !activeAudioUrl) {
      activeVideoLoadedRef.current = null;
      activeAudioLoadedRef.current = null;
      setPlayerReady(false);
      setIsPlaying(false);
      setIsBuffering(false);
      setPlayerError('');
      setCurrentTime(0);
      setDuration(0);
      return undefined;
    }

    if (activeAudioUrl) {
      if (ytPlayerRef.current) {
        stopYtPolling();
        ytPlayerRef.current.pauseVideo?.();
      }
      if (activeAudioLoadedRef.current === activeAudioUrl) return undefined;
      activeAudioLoadedRef.current = activeAudioUrl;
      activeVideoLoadedRef.current = null;

      setPlayerError('');
      setPlayerReady(false);
      setIsBuffering(true);
      setCurrentTime(0);
      setDuration(0);

      const audio = audioRef.current;
      if (audio) {
        audio.pause();
        audio.src = activeAudioUrl;
        syncAudioSettingsToEngines();
        audio.load();
      }
      return undefined;
    }

    // YouTube playback path
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.removeAttribute('src');
    }
    activeAudioLoadedRef.current = null;

    if (activeVideoLoadedRef.current === activeYoutubeId && ytPlayerRef.current) {
      return undefined;
    }

    // Reuse existing mounted YT.Player instance without destroying it
    if (
      ytPlayerRef.current &&
      typeof ytPlayerRef.current.loadVideoById === 'function'
    ) {
      activeVideoLoadedRef.current = activeYoutubeId;
      setPlayerError('');
      setCurrentTime(0);
      setDuration(0);
      setIsBuffering(true);

      if (shouldPlayOnLoadRef.current) {
        shouldPlayOnLoadRef.current = false;
        ytPlayerRef.current.loadVideoById(activeYoutubeId);
      } else {
        ytPlayerRef.current.cueVideoById(activeYoutubeId);
      }
      syncAudioSettingsToEngines();
      return undefined;
    }

    // Create the single YT.Player once when first YouTube track is loaded
    if (ytInitInFlightRef.current) return undefined;
    ytInitInFlightRef.current = true;

    let cancelled = false;
    setPlayerError('');
    setPlayerReady(false);
    setIsBuffering(true);
    setCurrentTime(0);
    setDuration(0);

    loadYouTubeIframeAPI().then((apiAvailable) => {
      ytInitInFlightRef.current = false;
      if (cancelled || !apiAvailable || !ytSlotRef.current || !window.YT?.Player) {
        if (!apiAvailable && !cancelled) {
          setIsBuffering(false);
          setPlayerError('Failed to load YouTube IFrame API.');
        }
        return;
      }

      const targetVideoId = currentTrackRef.current?.youtubeId || activeYoutubeId;
      if (!targetVideoId) return;

      activeVideoLoadedRef.current = targetVideoId;

      ytPlayerRef.current = new window.YT.Player(ytSlotRef.current, {
        videoId: targetVideoId,
        width: '240',
        height: '180',
        playerVars: {
          autoplay: 0,
          controls: 0,
          enablejsapi: 1,
          modestbranding: 1,
          rel: 0,
          playsinline: 1,
          iv_load_policy: 3,
          disablekb: 1,
          origin: window.location.origin,
        },
        events: {
          onReady: (event) => {
            const player = event.target;
            setPlayerReady(true);
            setIsBuffering(false);
            setPlayerError('');

            const dur = player.getDuration?.();
            if (Number.isFinite(dur) && dur > 0) {
              setDuration(dur);
            }

            syncAudioSettingsToEngines();

            // Check if another track was selected while initializing
            const latestId = currentTrackRef.current?.youtubeId;
            if (latestId && latestId !== activeVideoLoadedRef.current) {
              activeVideoLoadedRef.current = latestId;
              if (shouldPlayOnLoadRef.current) {
                shouldPlayOnLoadRef.current = false;
                player.loadVideoById(latestId);
              } else {
                player.cueVideoById(latestId);
              }
              return;
            }

            if (shouldPlayOnLoadRef.current) {
              shouldPlayOnLoadRef.current = false;
              player.playVideo();
            }
          },
          onStateChange: (event) => {
            // Confirm UI state strictly from real YouTube events:
            // -1 unstarted, 0 ended, 1 playing, 2 paused, 3 buffering, 5 video cued
            if (event.data === 1) {
              setIsPlaying(true);
              setIsBuffering(false);
              setPlayerReady(true);
              setPlayerError('');
              syncAudioSettingsToEngines();
              const dur = event.target.getDuration?.();
              if (Number.isFinite(dur) && dur > 0) setDuration(dur);
              startYtPolling();
            } else if (event.data === 2) {
              setIsPlaying(false);
              setIsBuffering(false);
              stopYtPolling();
            } else if (event.data === 3) {
              setIsBuffering(true);
            } else if (event.data === 5) {
              setPlayerReady(true);
              setIsBuffering(false);
              const dur = event.target.getDuration?.();
              if (Number.isFinite(dur) && dur > 0) setDuration(dur);
            } else if (event.data === 0) {
              setIsPlaying(false);
              setIsBuffering(false);
              stopYtPolling();
              advanceTrack(1, true);
            }
          },
          onError: (event) => {
            setIsPlaying(false);
            setIsBuffering(false);
            setPlayerReady(false);
            stopYtPolling();
            setPlayerError(mapYouTubeErrorMessage(event.data));
          },
        },
      });
    });

    return () => {
      cancelled = true;
    };
  }, [
    activeYoutubeId,
    activeAudioUrl,
    advanceTrack,
    startYtPolling,
    stopYtPolling,
    syncAudioSettingsToEngines,
  ]);

  const playTrack = useCallback(
    (index) => {
      const list = tracksRef.current;
      if (index < 0 || index >= list.length) return;

      const target = list[index];
      setPlayerError('');
      setMenuPath(['nowplaying']);
      setSelectedIndex(0);

      if (index === indexRef.current) {
        if (target?.audioUrl && audioRef.current) {
          audioRef.current.currentTime = 0;
          syncAudioSettingsToEngines();
          audioRef.current.play().catch((err) => {
            if (err?.name === 'AbortError') return;
            setPlayerError(
              err?.name === 'NotAllowedError'
                ? 'Press Play to start audio playback.'
                : 'Unable to play this audio file.'
            );
          });
          return;
        }
        if (target?.youtubeId && ytPlayerRef.current?.playVideo) {
          ytPlayerRef.current.seekTo?.(0, true);
          syncAudioSettingsToEngines();
          ytPlayerRef.current.playVideo();
          return;
        }
      }

      setCurrentTime(0);
      setDuration(0);
      setIsBuffering(true);
      shouldPlayOnLoadRef.current = true;
      setCurrentTrackIndex(index);

      // Call synchronously inside user click gesture to preserve audio playback permission
      if (target?.audioUrl && audioRef.current) {
        activeAudioLoadedRef.current = target.audioUrl;
        activeVideoLoadedRef.current = null;
        audioRef.current.pause();
        audioRef.current.src = target.audioUrl;
        audioRef.current.load();
        syncAudioSettingsToEngines();
        shouldPlayOnLoadRef.current = false;
        audioRef.current.play().catch((err) => {
          if (err?.name === 'AbortError') return;
          setIsBuffering(false);
          setPlayerError(
            err?.name === 'NotAllowedError'
              ? 'Press Play to start audio playback.'
              : 'Unable to play this audio file.'
          );
        });
      } else if (
        target?.youtubeId &&
        ytPlayerRef.current &&
        typeof ytPlayerRef.current.loadVideoById === 'function'
      ) {
        activeVideoLoadedRef.current = target.youtubeId;
        activeAudioLoadedRef.current = null;
        ytPlayerRef.current.loadVideoById(target.youtubeId);
        syncAudioSettingsToEngines();
        shouldPlayOnLoadRef.current = false;
      }
    },
    [syncAudioSettingsToEngines]
  );

  const togglePlayPause = useCallback(() => {
    const track = currentTrackRef.current;
    if (!track) return;

    setPlayerError('');

    if (track.audioUrl && audioRef.current) {
      if (isPlayingRef.current) {
        audioRef.current.pause();
      } else {
        syncAudioSettingsToEngines();
        audioRef.current.play().catch((err) => {
          if (err?.name === 'AbortError') return;
          setPlayerError(
            err?.name === 'NotAllowedError'
              ? 'Click Play again to allow audio.'
              : 'Unable to play audio.'
          );
        });
      }
      return;
    }

    const yt = ytPlayerRef.current;
    if (track.youtubeId && yt) {
      if (isPlayingRef.current) {
        yt.pauseVideo?.();
      } else {
        setIsBuffering(true);
        syncAudioSettingsToEngines();
        yt.playVideo?.();
      }
    }
  }, [syncAudioSettingsToEngines]);

  const nextTrack = useCallback(() => advanceTrack(1, false), [advanceTrack]);
  const prevTrack = useCallback(() => advanceTrack(-1, false), [advanceTrack]);

  const seekTo = useCallback(
    (seconds) => {
      const track = currentTrackRef.current;
      if (!track || duration <= 0) return;
      const clamped = Math.max(0, Math.min(duration, seconds));

      if (track.audioUrl && audioRef.current) {
        audioRef.current.currentTime = clamped;
        setCurrentTime(clamped);
      } else if (track.youtubeId && ytPlayerRef.current?.seekTo) {
        ytPlayerRef.current.seekTo(clamped, true);
        setCurrentTime(clamped);
      }
    },
    [duration]
  );

  const toggleMute = useCallback(() => {
    const yt = ytPlayerRef.current;
    const currentlyMuted =
      yt && typeof yt.isMuted === 'function'
        ? yt.isMuted()
        : isMutedRef.current;

    if (currentlyMuted) {
      const restoredVol =
        prevVolumeRef.current > 0 ? prevVolumeRef.current : 80;
      setIsMuted(false);
      setVolume(restoredVol);
      isMutedRef.current = false;
      volumeRef.current = restoredVol;

      if (yt) {
        yt.unMute?.();
        yt.setVolume?.(restoredVol);
      }
      if (audioRef.current) {
        audioRef.current.muted = false;
        audioRef.current.volume = restoredVol / 100;
      }
    } else {
      if (volumeRef.current > 0) {
        prevVolumeRef.current = volumeRef.current;
      }
      setIsMuted(true);
      isMutedRef.current = true;

      if (yt) {
        yt.mute?.();
      }
      if (audioRef.current) {
        audioRef.current.muted = true;
      }
    }
  }, []);

  const shufflePlay = useCallback(() => {
    const list = tracksRef.current;
    if (!list.length) return;
    setShuffle(true);
    const randomIdx = Math.floor(Math.random() * list.length);
    playTrack(randomIdx);
  }, [playTrack]);

  const toggleShuffle = useCallback(() => {
    setShuffle((prev) => !prev);
  }, []);

  const cycleRepeat = useCallback(() => {
    setRepeat((prev) =>
      prev === 'off' ? 'one' : prev === 'one' ? 'all' : 'off'
    );
  }, []);

  const addLocalAudioFiles = useCallback((fileList) => {
    const files = Array.from(fileList || []).filter(
      (file) =>
        file.type.startsWith('audio/') ||
        /\.(mp3|wav|ogg|m4a|flac|aac|webm)$/i.test(file.name)
    );
    if (!files.length) return 0;

    const nextEntries = files.map((file, idx) => {
      const url = URL.createObjectURL(file);
      blobUrlsRef.current.push(url);
      const cleanName = file.name
        .replace(/\.[^/.]+$/, '')
        .replace(/[_-]+/g, ' ');
      return {
        id: `local-${Date.now()}-${idx}`,
        title: cleanName || 'Audio Track',
        artist: IPOD_OWNER_NAME,
        album: 'Local Audio',
        audioUrl: url,
        artworkUrl: null,
      };
    });

    const startIndex = tracksRef.current.length;
    setTracks((prev) => [...prev, ...nextEntries]);
    setPlayerError('');
    shouldPlayOnLoadRef.current = false;
    setCurrentTrackIndex(startIndex);
    setMenuPath(['main', 'music', 'allsongs']);
    setSelectedIndex(startIndex);
    return nextEntries.length;
  }, []);

  const addYouTubeTrack = useCallback(async (rawInput) => {
    const rawItems = (rawInput || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const parsedIds = rawItems.map(extractYouTubeId).filter(Boolean);
    if (!parsedIds.length) {
      return { ok: false, error: 'Enter a valid YouTube URL or 11-character ID.' };
    }

    const startIdx = tracksRef.current.length;
    const nowStamp = Date.now();
    const added = parsedIds.map((videoId, i) => ({
      id: `yt-${videoId}-${nowStamp}-${i}`,
      youtubeId: videoId,
      title: `Track (${videoId})`,
      artist: 'YouTube',
      artworkUrl: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
    }));

    setPlayerError('');
    shouldPlayOnLoadRef.current = false;
    setTracks((prev) => [...prev, ...added]);
    setCurrentTrackIndex(startIdx);
    setMenuPath(['main', 'music', 'allsongs']);
    setSelectedIndex(startIdx);

    // Enrich track titles/artists via oEmbed without touching active player lifecycle
    added.forEach(async (entry) => {
      const watchUrl = `https://www.youtube.com/watch?v=${entry.youtubeId}`;
      try {
        const res = await fetch(
          `https://www.youtube.com/oembed?url=${encodeURIComponent(
            watchUrl
          )}&format=json`
        );
        if (res.ok) {
          const data = await res.json();
          setTracks((prev) =>
            prev.map((item) =>
              item.id === entry.id
                ? {
                    ...item,
                    title: data.title || item.title,
                    artist: data.author_name || item.artist,
                    artworkUrl: data.thumbnail_url || item.artworkUrl,
                  }
                : item
            )
          );
        }
      } catch {
        // Keep basic metadata cleanly if oEmbed fails
      }
    });

    return { ok: true, count: added.length };
  }, []);

  const openPlayer = useCallback(() => setIsPlayerOpen(true), []);
  const closePlayer = useCallback(() => setIsPlayerOpen(false), []);

  const value = useMemo(
    () => ({
      ownerName: IPOD_OWNER_NAME,
      tracks,
      currentTrackIndex,
      currentTrack,
      isPlaying,
      isBuffering,
      isMuted,
      volume,
      playerReady,
      playerError,
      currentTime,
      duration,
      shuffle,
      repeat,
      isPlayerOpen,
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
      openPlayer,
      closePlayer,
      playTrack,
      togglePlayPause,
      nextTrack,
      prevTrack,
      seekTo,
      toggleMute,
      shufflePlay,
      toggleShuffle,
      cycleRepeat,
      addLocalAudioFiles,
      addYouTubeTrack,
    }),
    [
      tracks,
      currentTrackIndex,
      currentTrack,
      isPlaying,
      isBuffering,
      isMuted,
      volume,
      playerReady,
      playerError,
      currentTime,
      duration,
      shuffle,
      repeat,
      isPlayerOpen,
      menuPath,
      selectedIndex,
      backlight,
      backlightAutoEnabled,
      lcdFilter,
      bootComplete,
      openPlayer,
      closePlayer,
      playTrack,
      togglePlayPause,
      nextTrack,
      prevTrack,
      seekTo,
      toggleMute,
      shufflePlay,
      toggleShuffle,
      cycleRepeat,
      addLocalAudioFiles,
      addYouTubeTrack,
    ]
  );

  return (
    <MusicContext.Provider value={value}>
      {/* Single persistent playback engines mounted inside viewport bounds outside all routes */}
      <audio ref={audioRef} preload="metadata" playsInline className="hidden" />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed bottom-0 right-0 -z-10 w-[240px] h-[180px] opacity-[0.001] overflow-hidden"
      >
        <div ref={ytSlotRef} className="w-full h-full" />
      </div>
      {children}
    </MusicContext.Provider>
  );
}

export function useMusic() {
  const ctx = useContext(MusicContext);
  if (!ctx) {
    throw new Error('useMusic must be used within a MusicProvider');
  }
  return ctx;
}
