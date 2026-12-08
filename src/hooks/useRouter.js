import { useCallback, useEffect, useState } from 'react';

function normalizePath(rawPath) {
  if (!rawPath || rawPath === '/') return '/';
  const cleaned = rawPath.replace(/\/+$/, '');
  return cleaned || '/';
}

/**
 * Lightweight client-side History API router supporting direct section URLs,
 * page refreshes, and browser Back/Forward navigation with zero dependencies.
 */
export function useRouter() {
  const [pathname, setPathname] = useState(() =>
    typeof window !== 'undefined' ? normalizePath(window.location.pathname) : '/'
  );

  useEffect(() => {
    const handlePopState = () => {
      setPathname(normalizePath(window.location.pathname));
      window.scrollTo(0, 0);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback((to) => {
    const target = normalizePath(to);
    if (normalizePath(window.location.pathname) === target) return;

    window.history.pushState(null, '', target);
    setPathname(target);
    window.scrollTo(0, 0);
  }, []);

  return { pathname, navigate };
}
