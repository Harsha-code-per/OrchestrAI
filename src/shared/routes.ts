// The pages of the site: the public landing page at '/', and the app pages (planner, my plan, help) behind its sidebar.
//  The browser shows one per path, and the server answers each of them with the same HTML shell,
// so a reload or a shared link on any page works. Anything else is a real 404.
export const PAGE_PATHS = ['/', '/planner', '/plan', '/how-it-works', '/guide', '/faq'] as const;
export type PagePath = (typeof PAGE_PATHS)[number];

/** The page path for a URL path, ignoring one trailing slash; null when it is not a page. */
export function pagePathOf(urlPath: string): PagePath | null {
  const trimmed = urlPath.length > 1 && urlPath.endsWith('/') ? urlPath.slice(0, -1) : urlPath;
  return PAGE_PATHS.find((path) => path === trimmed) ?? null;
}
