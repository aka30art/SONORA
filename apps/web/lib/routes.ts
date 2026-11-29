/**
 * App routes. Session and project IDs travel in the query string so every page
 * is a real static file on GitHub Pages and a hard refresh never 404s.
 * Legacy `/studio/:id` and `/projects/:id` links are redirected by app/not-found.tsx.
 */
export const studioHref = (id: string) => `/studio?id=${encodeURIComponent(id)}`;
export const projectHref = (id: string) => `/project?id=${encodeURIComponent(id)}`;
export const LEGACY_PATTERN = /\/(studio|projects)\/([A-Za-z0-9_-]+)\/?$/;
