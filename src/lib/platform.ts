/**
 * Platform detection for the DroidROM Web Hub native apps (Tauri 2, see src-tauri/).
 *
 * The same React app is served on the web (GitHub Pages) and bundled inside the Windows, macOS,
 * Linux and Android apps. Native builds are made with `vite --mode native`, which sets
 * import.meta.env.VITE_NATIVE to '1' (vite.config.ts); web builds leave it undefined, so the
 * native-only code below is removed from the web bundle.
 */

import { externalUrlForApp } from './externalUrl';

export { externalUrlForApp };

/** Tauri injects this object into every page it serves. */
type TauriWindow = Window & { __TAURI_INTERNALS__?: unknown };

/** True when this bundle was built for the native apps. A compile-time constant. */
export const IS_NATIVE_BUILD: boolean = import.meta.env.VITE_NATIVE === '1';

/** True when the page is running inside the Tauri app window (desktop or Android). */
export const isTauri = (): boolean =>
  typeof window !== 'undefined' && '__TAURI_INTERNALS__' in (window as TauriWindow);

/** True in the native apps: a native build, or any page running inside Tauri. */
export const isNativeApp = (): boolean => IS_NATIVE_BUILD || isTauri();

export type NativeOs = 'windows' | 'macos' | 'linux' | 'android' | 'ios' | 'unknown';

/** Best-effort guess of the visitor's operating system from the user agent (web and native). */
export const detectOs = (ua: string = typeof navigator !== 'undefined' ? navigator.userAgent : ''): NativeOs => {
  if (/android/i.test(ua)) return 'android';
  if (/iphone|ipad|ipod/i.test(ua)) return 'ios';
  if (/windows/i.test(ua)) return 'windows';
  if (/mac os x|macintosh/i.test(ua)) return 'macos';
  if (/linux|x11|cros/i.test(ua)) return 'linux';
  return 'unknown';
};

/**
 * Should a link to `href` leave the app window and open in the system browser?
 * Only http(s) links to another origin do (http is upgraded to https by openExternal); in-app
 * links, blob:/data: downloads and anchors stay.
 */
export const isExternalHref = (href: string, base: string = window.location.href): boolean => {
  let url: URL;
  try {
    url = new URL(href, base);
  } catch {
    return false;
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return false;
  return url.origin !== new URL(base).origin;
};

/** Opens an http(s) URL in the system browser (native, upgraded to https) or a new tab (web). */
export const openExternal = async (href: string): Promise<void> => {
  const url = new URL(href, window.location.href);
  if (isTauri()) {
    // The opener capability (src-tauri/capabilities/default.json) only allows https: URLs, so
    // http: links are upgraded rather than silently dropped.
    const target = externalUrlForApp(url.href);
    if (!target) return;
    const { openUrl } = await import('@tauri-apps/plugin-opener');
    await openUrl(target);
    return;
  }
  window.open(url.href, '_blank', 'noopener,noreferrer');
};

let initialised = false;

/**
 * Native-app bootstrap, called once from main.tsx. On the web it returns at once (and the
 * bundler drops its body). In the app it sends external links (target=_blank links, ROM and
 * GitHub release downloads, window.open) to the system browser instead of the app window.
 * The Rust side (src-tauri/src/lib.rs) also blocks any other navigation away from the app.
 */
export function initNativePlatform(): void {
  if (!IS_NATIVE_BUILD) return;
  if (initialised || !isTauri()) return;
  initialised = true;

  document.documentElement.dataset.native = 'true';

  document.addEventListener(
    'click',
    (event) => {
      if (event.defaultPrevented || event.button > 1) return;
      const target = event.target instanceof Element ? event.target : null;
      const anchor = target?.closest('a[href]') as HTMLAnchorElement | null;
      if (!anchor) return;
      const href = anchor.getAttribute('href') ?? '';
      if (!isExternalHref(href)) return;
      event.preventDefault();
      void openExternal(href).catch((err) => console.error('Could not open link in the browser', err));
    },
    // Capture phase, so the link is handled even when a component stops propagation.
    true,
  );
  // Middle-click opens links too.
  document.addEventListener(
    'auxclick',
    (event) => {
      if (event.button !== 1) return;
      const target = event.target instanceof Element ? event.target : null;
      const anchor = target?.closest('a[href]') as HTMLAnchorElement | null;
      if (!anchor || !isExternalHref(anchor.getAttribute('href') ?? '')) return;
      event.preventDefault();
      void openExternal(anchor.href).catch(() => undefined);
    },
    true,
  );

  const nativeOpen = window.open.bind(window);
  window.open = (url?: string | URL, target?: string, features?: string): Window | null => {
    const href = url === undefined ? '' : String(url);
    if (href && isExternalHref(href)) {
      void openExternal(href).catch((err) => console.error('Could not open link in the browser', err));
      return null;
    }
    return nativeOpen(url, target, features);
  };
}
