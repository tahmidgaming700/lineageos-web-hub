/**
 * "Get the app": downloads of the DroidROM Web Hub native apps (Windows, macOS, Linux, Android),
 * built by .github/workflows/native-apps.yml and published as GitHub pre-releases tagged
 * droidrom-hub-apps-<version> (see src/lib/nativeApps.ts).
 *
 * - It renders nothing inside the native apps themselves.
 * - With a published release it links each file directly, the visitor's system first.
 * - With no release yet, or when GitHub cannot be reached, every link goes to the releases page,
 *   so nothing points at a file that does not exist.
 */
import { useEffect, useMemo, useState } from 'react';
import { AppWindow, Download, ExternalLink, Laptop, Monitor, ShieldAlert, Smartphone, Terminal, type LucideIcon } from 'lucide-react';
import { detectOs, isNativeApp, type NativeOs } from '../../lib/platform';
import {
  loadNativeAppsRelease,
  nativeAppFileName,
  NATIVE_APPS_RELEASES_URL,
  type NativeAppsPlatform,
  type NativeAppsState,
} from '../../lib/nativeApps';

interface AppFile {
  /** File name suffix after DroidROM-Web-Hub-<version>- */
  suffix: string;
  label: string;
}

interface PlatformInfo {
  id: NativeAppsPlatform;
  name: string;
  icon: LucideIcon;
  note: string;
  files: AppFile[];
}

const PLATFORMS: PlatformInfo[] = [
  {
    id: 'windows',
    name: 'Windows',
    icon: Monitor,
    note: 'Windows 10 and 11, 64-bit. Not code-signed: SmartScreen may ask you to confirm (More info, Run anyway).',
    files: [
      { suffix: 'windows-x64-setup.exe', label: 'Installer (.exe)' },
      { suffix: 'windows-x64.msi', label: 'MSI package' },
    ],
  },
  {
    id: 'macos',
    name: 'macOS',
    icon: Laptop,
    note: 'macOS 10.15 or later, Apple silicon and Intel. Not notarized: the first time, right-click the app and choose Open (or System Settings, Privacy & Security, Open Anyway).',
    files: [{ suffix: 'macos-universal.dmg', label: 'Disk image (.dmg)' }],
  },
  {
    id: 'linux',
    name: 'Linux',
    icon: Terminal,
    note: 'x86_64. AppImage runs on most distributions; .deb for Debian/Ubuntu, .rpm for Fedora/openSUSE.',
    files: [
      { suffix: 'linux-x86_64.AppImage', label: 'AppImage' },
      { suffix: 'linux-amd64.deb', label: '.deb' },
      { suffix: 'linux-x86_64.rpm', label: '.rpm' },
    ],
  },
  {
    id: 'android',
    name: 'Android',
    icon: Smartphone,
    note: 'Android 7.0 or later (ARM and x86_64). Allow installs from your browser or file manager when asked.',
    files: [{ suffix: 'android-universal.apk', label: 'APK' }],
  },
];

export function NativeAppsCard({ className = '' }: { className?: string }) {
  const inApp = useMemo(() => isNativeApp(), []);
  const visitorOs: NativeOs = useMemo(() => detectOs(), []);
  const [state, setState] = useState<NativeAppsState>({ status: 'loading' });

  useEffect(() => {
    if (inApp) return;
    let alive = true;
    loadNativeAppsRelease().then((next) => {
      if (alive) setState(next);
    });
    return () => {
      alive = false;
    };
  }, [inApp]);

  const ordered = useMemo(
    () => [...PLATFORMS].sort((a, b) => Number(b.id === visitorOs) - Number(a.id === visitorOs)),
    [visitorOs],
  );

  // Inside the Windows, macOS, Linux or Android app there is nothing to download.
  if (inApp) return null;

  const release = state.status === 'ready' ? state.release : null;
  const pageUrl = release?.url ?? NATIVE_APPS_RELEASES_URL;
  const fileUrl = (suffix: string): string | null =>
    release ? release.assets[nativeAppFileName(release.version, suffix)] ?? null : null;

  return (
    <section aria-labelledby="native-apps-title" className={`m3-pane p-5 sm:p-8 ${className}`}>
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="flex items-start gap-4">
          <span className="m3-icon-well m3-icon-well-tertiary w-12 h-12 rounded-shape-lg shrink-0" aria-hidden="true">
            <AppWindow className="w-6 h-6" />
          </span>
          <div className="space-y-1">
            <h2 id="native-apps-title" className="type-headline-sm-emph text-on-surface">
              Get the app
            </h2>
            <p className="type-body-md text-on-surface-variant max-w-2xl">
              DroidROM Web Hub as a native app for Windows, macOS, Linux and Android. Same hub, its own window, links open in
              your browser.
            </p>
          </div>
        </div>
        <a href={pageUrl} target="_blank" rel="noopener noreferrer" className="m3-btn-outlined shrink-0 self-start">
          <span>{release ? `Release ${release.version}` : 'All releases'}</span>
          <ExternalLink aria-hidden="true" />
        </a>
      </div>

      {state.status === 'none' && (
        <p role="status" className="mt-4 rounded-shape-lg bg-surface-container-high text-on-surface px-4 py-3 type-body-md">
          The apps have not been published yet. They will appear on the releases page as soon as the first build is out.
        </p>
      )}
      {state.status === 'error' && (
        <p role="status" className="mt-4 rounded-shape-lg bg-surface-container-high text-on-surface px-4 py-3 type-body-md">
          GitHub could not be reached to find the newest version. The links below open the releases page.
        </p>
      )}

      <ul className="mt-5 grid gap-3 sm:grid-cols-2">
        {ordered.map((p) => {
          const Icon = p.icon;
          const isYours = p.id === visitorOs;
          // One filled button in the card: the first file for the visitor's own system.
          const emphasis = (fileIndex: number) => (isYours && fileIndex === 0 ? 'm3-btn-filled' : 'm3-btn-tonal');
          return (
            <li key={p.id} className={`m3-card-outlined p-4 sm:p-5 ${isYours ? 'shadow-[inset_0_0_0_2px_var(--md-sys-color-primary)]' : ''}`}>
              <div className="flex items-center gap-3">
                <span className="m3-icon-well m3-icon-well-surface w-10 h-10 rounded-shape-md" aria-hidden="true">
                  <Icon className="w-5 h-5" />
                </span>
                <h3 className="type-title-md-emph text-on-surface">{p.name}</h3>
                {isYours && <span className="m3-tag m3-tag-primary ml-auto">Your system</span>}
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {p.files.map((f, fi) => {
                  const href = fileUrl(f.suffix);
                  if (href) {
                    return (
                      <a key={f.suffix} href={href} target="_blank" rel="noopener noreferrer" className={`${emphasis(fi)} m3-btn-xs`}>
                        <Download aria-hidden="true" />
                        <span>{f.label}</span>
                      </a>
                    );
                  }
                  if (release) {
                    return (
                      <span key={f.suffix} className="m3-tag m3-tag-outline">
                        {f.label}: not in this release
                      </span>
                    );
                  }
                  return (
                    <a
                      key={f.suffix}
                      href={NATIVE_APPS_RELEASES_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="m3-btn-outlined m3-btn-xs"
                      aria-label={`${p.name} ${f.label} on the releases page`}
                    >
                      <span>{f.label}</span>
                      <ExternalLink aria-hidden="true" />
                    </a>
                  );
                })}
              </div>
              <p className="mt-3 type-body-sm text-on-surface-variant">{p.note}</p>
            </li>
          );
        })}
      </ul>

      <p className="mt-5 flex items-start gap-2 type-body-sm text-on-surface-variant">
        <ShieldAlert className="mt-0.5 w-4 h-4 shrink-0" aria-hidden="true" />
        <span>
          Pre-release builds made by GitHub Actions from this repository. Check each file against SHA256SUMS on the
          release page.
          {state.status === 'loading' && ' Looking up the newest release…'}
        </span>
      </p>
    </section>
  );
}

export default NativeAppsCard;
