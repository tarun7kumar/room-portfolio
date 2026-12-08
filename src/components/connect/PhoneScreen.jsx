import { useCallback, useEffect, useState } from 'react';
import {
  BatteryStatusIcon,
  CellularSignalIcon,
  WifiSignalIcon,
} from './AppIcons.jsx';
import ArcadeScreen from './ArcadeScreen.jsx';
import HomeScreen from './HomeScreen.jsx';
import LinkedInScreen from './LinkedInScreen.jsx';
import MailScreen from './MailScreen.jsx';

function formatStatusBarTime() {
  const now = new Date();
  const hours = now.getHours() % 12 || 12;
  const minutes = String(now.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

function StatusBar() {
  const [timeText, setTimeText] = useState(formatStatusBarTime);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setTimeText(formatStatusBarTime());
    }, 15000);
    return () => window.clearInterval(interval);
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute top-[10px] inset-x-0 z-20 h-[20px] px-[18px] flex items-center justify-between text-ink/90 select-none"
    >
      <span className="font-sans text-[10.5px] font-semibold tracking-[-0.02em] leading-none tabular-nums">
        {timeText}
      </span>

      <div className="flex items-center gap-[5px]">
        <CellularSignalIcon className="w-[12.5px] h-[9px]" />
        <WifiSignalIcon className="w-[12px] h-[9px]" />
        <BatteryStatusIcon className="w-[18px] h-[9px]" />
      </div>
    </div>
  );
}

/**
 * Interactive smartphone viewport rendered inside PhoneFrame.
 * Combines a subtle monochrome status bar, screen transitions between the home screen
 * and individual app views, and a minimal bottom home gesture indicator.
 */
export default function PhoneScreen() {
  const [activeApp, setActiveApp] = useState('home');

  const goHome = useCallback(() => setActiveApp('home'), []);

  return (
    <div className="relative w-full h-full bg-paper text-ink flex flex-col overflow-hidden">
      <StatusBar />

      <div
        key={activeApp}
        className="connect-screen-enter flex-1 min-h-0 w-full relative"
      >
        {activeApp === 'home' && <HomeScreen onOpenApp={setActiveApp} />}
        {activeApp === 'mail' && <MailScreen onBack={goHome} />}
        {activeApp === 'arcade' && <ArcadeScreen onBack={goHome} />}
        {activeApp === 'linkedin' && <LinkedInScreen onBack={goHome} />}
      </div>

      {/* Minimal bottom home gesture indicator (no dock) */}
      <div
        aria-hidden="true"
        className="shrink-0 h-4 flex items-center justify-center bg-paper/90"
      >
        {activeApp !== 'home' ? (
          <button
            type="button"
            onClick={goHome}
            aria-label="Return to phone home screen"
            className="w-20 h-1 rounded-full bg-ink/25 hover:bg-accent transition-colors cursor-pointer"
          />
        ) : (
          <span className="w-20 h-1 rounded-full bg-ink/20" />
        )}
      </div>
    </div>
  );
}
