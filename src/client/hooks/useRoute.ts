// A small History API router: the current page path, and a way to move to another without reloading.
import { useCallback, useEffect, useState } from 'react';
import { pagePathOf, type PagePath } from '../../shared/routes';

export interface Route {
  /** The page being shown, or null when the address is not a page. */
  readonly page: PagePath | null;
  readonly navigate: (to: PagePath) => void;
}

export function useRoute(): Route {
  const [pathname, setPathname] = useState(() => window.location.pathname);

  useEffect(() => {
    const onPop = (): void => {
      setPathname(window.location.pathname);
    };
    window.addEventListener('popstate', onPop);
    return () => {
      window.removeEventListener('popstate', onPop);
    };
  }, []);

  const navigate = useCallback((to: PagePath) => {
    window.history.pushState(null, '', to);
    setPathname(to);
  }, []);

  return { page: pagePathOf(pathname), navigate };
}
