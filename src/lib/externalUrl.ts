// Kept apart from platform.ts (which reads import.meta.env) so it can be unit-tested under Node.

/**
 * The URL the app hands to the system browser: http: links (e.g. imported bookmarks) are upgraded
 * to https:, because the opener capability only allows https. Anything else returns null.
 */
export const externalUrlForApp = (href: string, base: string = window.location.href): string | null => {
  let url: URL;
  try {
    url = new URL(href, base);
  } catch {
    return null;
  }
  if (url.protocol === 'http:') url.protocol = 'https:';
  return url.protocol === 'https:' ? url.href : null;
};
