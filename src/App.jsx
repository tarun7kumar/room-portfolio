import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import AboutPage from './components/AboutPage.jsx';
import AllProjectsPage from './components/AllProjectsPage.jsx';
import CertificationsPage from './components/CertificationsPage.jsx';
import ConnectModal from './components/connect/ConnectModal.jsx';
import FloatingMusicIndicator from './components/FloatingMusicIndicator.jsx';
import FocusLensNavbar from './components/FocusLensNavbar.jsx';
import IPodModal from './components/IPodModal.jsx';
import ProjectsPage from './components/ProjectsPage.jsx';
import RoomCanvas from './components/RoomCanvas.jsx';
import SectionPlaceholder from './components/SectionPlaceholder.jsx';
import SkillsPage from './components/SkillsPage.jsx';
import { MusicProvider, useMusic } from './context/MusicContext.jsx';
import { ROOM_HOTSPOTS } from './data/roomHotspots.js';
import {
  resolveHotspotIdFromPath,
  useRoomExploration,
} from './hooks/useRoomExploration.js';
import { useRouter } from './hooks/useRouter.js';

const DevBoundaryTracer = import.meta.env.DEV
  ? lazy(() => import('./components/DevBoundaryTracer.jsx'))
  : null;

function InkFilterDefs() {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none fixed w-0 h-0 overflow-hidden"
    >
      <defs>
        <filter id="ink-detail" x="-8%" y="-8%" width="116%" height="116%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.018"
            numOctaves="1"
            seed="5"
            result="noise"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="noise"
            scale="0.7"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </defs>
    </svg>
  );
}

function PortfolioShell() {
  const { pathname, navigate } = useRouter();
  const { openPlayer } = useMusic();
  const [isConnectOpen, setIsConnectOpen] = useState(false);
  const { visitedList, markVisited, hintDismissed, markHintDone } =
    useRoomExploration();

  const isDrawMode =
    import.meta.env.DEV &&
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('draw') === '1';

  const isAllProjects = pathname === '/projects/all';

  const activeSection = ROOM_HOTSPOTS.find(
    (hotspot) => `/${hotspot.id}` === pathname
  );

  // Clicking the iPod or phone hotspot opens its overlay right above the current view
  const handleNavigate = useCallback(
    (to) => {
      const targetHotspotId = resolveHotspotIdFromPath(to);
      if (targetHotspotId) {
        markVisited(targetHotspotId);
        markHintDone();
      }
      if (to === '/music') {
        openPlayer();
        return;
      }
      if (to === '/contact') {
        setIsConnectOpen(true);
        return;
      }
      navigate(to);
    },
    [markVisited, navigate, openPlayer]
  );

  const handleCloseConnect = useCallback(() => {
    setIsConnectOpen(false);
    if (pathname === '/contact') {
      navigate('/');
    }
  }, [pathname, navigate]);

  // Direct /music and /contact visits open their overlays over the blurred bedroom
  // and mark directly visited routes as explored.
  useEffect(() => {
    const hotspotId = resolveHotspotIdFromPath(pathname);
    if (hotspotId) {
      markVisited(hotspotId);
    }
    if (pathname === '/music') {
      openPlayer();
    } else if (pathname === '/contact') {
      setIsConnectOpen(true);
    }
  }, [pathname, markVisited, openPlayer]);

  // Keep browser Back/Forward navigation synchronized with Connect overlay state
  useEffect(() => {
    const onPopState = () => {
      if (window.location.pathname !== '/contact') {
        setIsConnectOpen(false);
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    if (isDrawMode) {
      document.title = 'byT — Boundary Tracer';
      return;
    }
    if (isAllProjects) {
      document.title = 'All Projects — byT';
      return;
    }
    if (activeSection?.id === 'music') {
      document.title = 'byT — Interactive Portfolio';
      return;
    }
    if (activeSection?.id === 'contact') {
      document.title = 'Contact — byT';
      return;
    }
    document.title = activeSection
      ? `${activeSection.label} — byT`
      : 'byT — Interactive Portfolio';
  }, [activeSection, isAllProjects, isDrawMode]);

  if (isDrawMode && DevBoundaryTracer) {
    return (
      <Suspense fallback={null}>
        <DevBoundaryTracer />
      </Suspense>
    );
  }

  let routeView = null;

  if (isAllProjects) {
    routeView = (
      <>
        <InkFilterDefs />
        <FocusLensNavbar pathname={pathname} onNavigate={handleNavigate} />
        <AllProjectsPage key="projects-all" />
      </>
    );
  } else if (activeSection?.id === 'projects') {
    routeView = (
      <>
        <InkFilterDefs />
        <FocusLensNavbar pathname={pathname} onNavigate={handleNavigate} />
        <ProjectsPage
          key="projects"
          onViewAll={() => navigate('/projects/all')}
        />
      </>
    );
  } else if (activeSection?.id === 'about') {
    routeView = (
      <>
        <InkFilterDefs />
        <FocusLensNavbar pathname={pathname} onNavigate={handleNavigate} />
        <AboutPage key="about" />
      </>
    );
  } else if (activeSection?.id === 'skills') {
    routeView = (
      <>
        <InkFilterDefs />
        <FocusLensNavbar pathname={pathname} onNavigate={handleNavigate} />
        <SkillsPage key="skills" />
      </>
    );
  } else if (activeSection?.id === 'certifications') {
    routeView = (
      <>
        <InkFilterDefs />
        <FocusLensNavbar pathname={pathname} onNavigate={handleNavigate} />
        <CertificationsPage key="certifications" />
      </>
    );
  } else if (
    activeSection &&
    activeSection.id !== 'music' &&
    activeSection.id !== 'contact'
  ) {
    routeView = (
      <>
        <InkFilterDefs />
        <FocusLensNavbar pathname={pathname} onNavigate={handleNavigate} />
        <SectionPlaceholder key={activeSection.id} section={activeSection} />
      </>
    );
  } else {
    // Bedroom homepage (and /music or /contact direct URL backdrops) render without FocusLensNavbar
    routeView = (
      <main
        key="room"
        className="route-enter h-dvh w-screen max-w-full overflow-hidden bg-paper text-ink"
      >
        <h1 className="sr-only">byT — Interactive Illustrated Room Portfolio</h1>
        <RoomCanvas
          onNavigate={handleNavigate}
          visitedList={visitedList}
          hintDismissed={hintDismissed}
          onHintDone={markHintDone}
        />
      </main>
    );
  }

  return (
    <>
      {routeView}
      <FloatingMusicIndicator />
      <ConnectModal isOpen={isConnectOpen} onClose={handleCloseConnect} />
      <IPodModal />
    </>
  );
}

export default function App() {
  return (
    <MusicProvider>
      <PortfolioShell />
    </MusicProvider>
  );
}
