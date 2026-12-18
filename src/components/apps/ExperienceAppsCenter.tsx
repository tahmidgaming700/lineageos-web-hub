/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronDown,
  Copy,
  DownloadCloud,
  ExternalLink,
  FileCheck2,
  Info,
  ShieldCheck,
  Terminal,
  Tv,
} from 'lucide-react';
import { OsLogo } from '../brand/OsLogo';
import {
  APP_CATEGORIES,
  APPS_MIN_ANDROID,
  APPS_README,
  APPS_SOURCE_URL,
  APPS_SUMS,
  APPS_TAG,
  APPS_TARGET_SDK,
  APPS_VERSION,
  APPS_ZIP,
  AppCategory,
  EXPERIENCE_APPS,
  ExperienceApp,
  ReleaseAsset,
  SUPPORT_LABEL,
  SupportLevel,
  TV_APP_INFO,
  TV_TAG,
  appFileUrl,
  formatBytes,
  selectTvFiles,
  sha256Of,
} from '../../data/experienceAppsData';
import { ReleaseState, useRelease } from '../../lib/githubRelease';

interface ExperienceAppsCenterProps {
  onNavigateToExperienceUi?: () => void;
  onNavigateToVerifier?: (expectedHash: string, filename: string) => void;
}

const iconBase = `${import.meta.env.BASE_URL}assets/apps/`;

/* ------------------------------------------------------------------------------------------
 * Small building blocks
 * ---------------------------------------------------------------------------------------- */

// Focus: the global M3 focus ring (3px secondary outline) applies to every link, button and [tabindex].

/** Primary action (one per region). */
const primaryBtn = 'm3-btn-filled';

/** Secondary action. */
const pillBtn = 'm3-btn-tonal';

/** Low-emphasis action. */
const quietBtn = 'm3-btn-outlined';

/** A shell command on its own line: never wrapped, scrolls sideways if it is wider than the screen. */
const Command: React.FC<{ children: string }> = ({ children }) => (
  // tabIndex: keyboard users can scroll a command that is wider than the screen.
  <pre tabIndex={0} className="mt-2 max-w-full overflow-x-auto whitespace-pre rounded-shape-md bg-surface-container-highest px-3 py-2 font-mono type-body-sm text-on-surface">
    <code>{children}</code>
  </pre>
);

/** Status tag tone per support level (M3 container roles). */
const SUPPORT_STYLE: Record<SupportLevel, string> = {
  full: 'm3-tag-success',
  works: 'm3-tag-primary',
  mostly: 'm3-tag-warning',
  limited: 'm3-tag-error',
  preview: 'm3-tag-outline',
};

const AppIcon: React.FC<{ icon: string; size: number; eager?: boolean }> = ({ icon, size, eager }) => (
  <img
    src={iconBase + icon}
    alt=""
    width={size}
    height={size}
    loading={eager ? 'eager' : 'lazy'}
    decoding="async"
    className="shrink-0 rounded-[24%] shadow-elevation-1"
    style={{ width: size, height: size }}
  />
);

const CopyButton: React.FC<{ text: string; label: string }> = ({ text, label }) => {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        navigator.clipboard
          ?.writeText(text)
          .then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
          })
          .catch(() => undefined);
      }}
      className="m3-icon-btn m3-btn-xs shrink-0 -my-1.5"
      aria-label={copied ? 'Copied' : label}
      title={copied ? 'Copied' : label}
    >
      {copied ? <Check className="text-success" /> : <Copy />}
    </button>
  );
};

/* ------------------------------------------------------------------------------------------
 * App card
 * ---------------------------------------------------------------------------------------- */

interface AppCardProps {
  app: ExperienceApp;
  asset?: ReleaseAsset;
  /** True when the live release was read and this file is not in it. */
  missing: boolean;
  onNavigateToVerifier?: (expectedHash: string, filename: string) => void;
}

const AppCard: React.FC<AppCardProps> = ({ app, asset, missing, onNavigateToVerifier }) => {
  const [open, setOpen] = useState(false);
  const sha = sha256Of(asset);
  const size = asset ? formatBytes(asset.size) : undefined;
  const href = asset?.browser_download_url ?? appFileUrl(app.file);
  const detailsId = `app-details-${app.module}`;
  const category = APP_CATEGORIES.find((c) => c.id === app.category)?.label;

  return (
    <article
      className="m3-card-outlined p-5 flex flex-col gap-4 min-w-0"
      aria-labelledby={`app-name-${app.module}`}
    >
      <div className="flex items-start gap-3 min-w-0">
        <AppIcon icon={app.icon} size={56} />
        <div className="min-w-0 flex-1">
          <h3 id={`app-name-${app.module}`} className="type-title-md-emph text-on-surface">
            {app.name}
          </h3>
          <div className="type-body-sm text-on-surface-variant mt-0.5 flex flex-wrap gap-x-1.5">
            <span>{category}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono [overflow-wrap:anywhere]">{app.file}</span>
          </div>
        </div>
      </div>

      <p className="type-body-md text-on-surface-variant">{app.description}</p>

      <div className="m3-tile rounded-shape-md px-3 py-2.5 type-body-sm text-on-surface-variant">
        <span className={`m3-tag mr-2 type-label-md-emph ${SUPPORT_STYLE[app.support]}`}>
          {SUPPORT_LABEL[app.support]}
        </span>
        <span className="sr-only">on stock Android 9: </span>
        {app.supportNote}
      </div>

      <div className="mt-auto m3-btn-group flex-wrap pt-1">
        {missing ? (
          <span className="m3-tag m3-tag-outline min-h-10 px-4">
            Not in the current release
          </span>
        ) : (
          <a
            href={href}
            download={app.file}
            className={pillBtn}
            aria-label={`Download ${app.name} (${app.file}${size ? `, ${size}` : ''})`}
          >
            <DownloadCloud aria-hidden="true" />
            <span>Download{size ? ` · ${size}` : ''}</span>
          </a>
        )}
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls={detailsId}
          className="m3-btn-text"
        >
          <span>Details</span>
          <span className="sr-only"> for {app.name}</span>
          <ChevronDown className={`transition-transform duration-(--md-sys-motion-spatial-fast-duration) ease-spatial-fast ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
        </button>
      </div>

      {sha && (
        <div className="type-body-sm font-mono text-on-surface-variant truncate" title={`SHA-256 ${sha}`}>
          SHA-256 {sha.slice(0, 16)}…
        </div>
      )}

      <div id={detailsId} hidden={!open} className="pt-4 border-t border-outline-variant space-y-4 type-body-sm min-w-0">
          <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1.5">
            <dt className="text-on-surface-variant">Package</dt>
            <dd className="font-mono [overflow-wrap:anywhere] text-on-surface">{app.packageName}</dd>
            <dt className="text-on-surface-variant">Version</dt>
            <dd className="text-on-surface">{APPS_VERSION}</dd>
            <dt className="text-on-surface-variant">Min Android</dt>
            <dd className="text-on-surface">{APPS_MIN_ANDROID}</dd>
            <dt className="text-on-surface-variant">Target SDK</dt>
            <dd className="text-on-surface">{APPS_TARGET_SDK} (Android 11)</dd>
            {size && (
              <>
                <dt className="text-on-surface-variant">Size</dt>
                <dd className="text-on-surface">
                  {size} ({asset!.size.toLocaleString('en-US')} bytes)
                </dd>
              </>
            )}
          </dl>

          {sha ? (
            <div className="space-y-1.5">
              <div className="type-label-md text-on-surface-variant">SHA-256</div>
              <div className="flex items-start gap-2">
                <code className="flex-1 min-w-0 font-mono type-body-sm break-all text-on-surface">{sha}</code>
                <CopyButton text={sha} label={`Copy SHA-256 of ${app.file}`} />
              </div>
              {onNavigateToVerifier && (
                <button
                  type="button"
                  onClick={() => onNavigateToVerifier(sha, app.file)}
                  className={`${quietBtn} m3-btn-xs`}
                >
                  <ShieldCheck className="text-success" aria-hidden="true" />
                  <span>Verify a downloaded copy</span>
                </button>
              )}
            </div>
          ) : (
            <p className="text-on-surface-variant">
              SHA-256 unavailable right now; it is listed in{' '}
              <a href={appFileUrl(APPS_SUMS)} download={APPS_SUMS} className="underline font-semibold rounded-shape-xs text-primary">
                SHA256SUMS
              </a>
              .
            </p>
          )}

          <div className="space-y-1.5">
            <div className="type-label-md text-on-surface-variant">Install</div>
            <ul className="list-disc pl-4 space-y-1 text-on-surface-variant">
              <li>Open the APK on the phone and allow "Install unknown apps" for your browser or file manager.</li>
              <li>
                Or from a computer:
                <Command>{`adb install -r ${app.file}`}</Command>
              </li>
              {app.module === 'launcher' && (
                <li>
                  Then choose it as the Home app (on stock Android 9: Settings › Apps & notifications › Default apps ›
                  Home app).
                </li>
              )}
              {app.module === 'setupwizard' && <li>Open "Setup preview" from the app drawer.</li>}
              <li>
                On Experience UI this app is already built in as a system app; see "Updating" below.
              </li>
            </ul>
          </div>
      </div>
    </article>
  );
};

/* ------------------------------------------------------------------------------------------
 * Android TV edition (only when its release exists)
 * ---------------------------------------------------------------------------------------- */

const TvSection: React.FC<{ state: ReleaseState }> = ({ state }) => {
  if (state.status === 'missing') {
    return (
      <section
        aria-label="Android TV edition"
        className="rounded-shape-xl border border-dashed border-outline-variant px-5 py-4 type-body-md text-on-surface-variant flex items-center gap-3"
      >
        <Tv className="w-5 h-5 shrink-0" aria-hidden="true" />
        <span>Android TV edition: coming soon.</span>
      </section>
    );
  }
  if (state.status !== 'ok') return null;

  const { release } = state;
  const files = selectTvFiles(release);
  if (!files) return null;
  const { image, zip, sums, apks } = files;
  const notBootTested = /not boot-tested/i.test(release.body ?? '');

  const fileRow = (asset: ReleaseAsset, title: string, note: string) => (
    <li key={asset.name} className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 px-4 py-3">
      <div className="min-w-0 flex-1">
        <div className="type-title-sm-emph text-on-surface">{title}</div>
        <div className="type-body-sm text-on-surface-variant font-mono [overflow-wrap:anywhere]">{asset.name}</div>
        <div className="type-body-sm text-on-surface-variant mt-0.5">{note}</div>
      </div>
      <a
        href={asset.browser_download_url}
        download={asset.name}
        className={`${pillBtn} m3-btn-xs self-start sm:self-center`}
        aria-label={`Download ${asset.name} (${formatBytes(asset.size)})`}
      >
        <DownloadCloud aria-hidden="true" />
        <span>{formatBytes(asset.size)}</span>
      </a>
    </li>
  );

  return (
    <section aria-labelledby="tv-heading" className="m3-pane p-5 sm:p-6 space-y-4">
      <div className="flex items-start gap-3">
        <AppIcon icon="tvlauncher.svg" size={48} />
        <div className="min-w-0">
          <h2 id="tv-heading" className="type-title-lg-emph flex flex-wrap items-center gap-2">
            <span>Experience UI for Android TV</span>
            {release.prerelease && (
              <span className="m3-tag m3-tag-warning">
                Pre-release
              </span>
            )}
          </h2>
          <p className="type-body-md text-on-surface-variant mt-1">
            Experience TV Home and eight Experience apps on the LineageOS 18.1 Android TV GSI (Android 11). For Treble
            TV boxes with A/B partitions and a 32-bit userspace with 64-bit binder (arm32_binder64 / a64), vendor Android
            11 or older. Not for phones or arm64 devices.
          </p>
        </div>
      </div>

      {notBootTested && (
        <div className="flex items-start gap-3 rounded-shape-lg bg-warning-container text-on-warning-container px-4 py-3 type-body-md">
          <Info className="w-5 h-5 shrink-0" aria-hidden="true" />
          <span>The release notes say this image has not been boot-tested on any TV device yet. Keep your stock images.</span>
        </div>
      )}

      <ul className="m3-tile divide-y divide-outline-variant overflow-hidden">
        {image && fileRow(image, 'System image (GSI)', 'xz -d, then fastboot flash system on an unlocked device.')}
        {zip && fileRow(zip, 'Recovery installer', 'For custom recoveries on devices with a plain system partition.')}
        {apks.map((a) => {
          const info = TV_APP_INFO[a.name];
          return (
            <li key={a.name} className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 px-4 py-3">
              <div className="flex items-center gap-3 min-w-0 flex-1">
                {info && <AppIcon icon={info.icon} size={36} />}
                <div className="min-w-0">
                  <div className="type-title-sm-emph text-on-surface">{info?.name ?? a.name}</div>
                  <div className="type-body-sm text-on-surface-variant font-mono [overflow-wrap:anywhere]">{a.name}</div>
                  {info?.description && <div className="type-body-sm text-on-surface-variant">{info.description}</div>}
                </div>
              </div>
              <a
                href={a.browser_download_url}
                download={a.name}
                className={`${pillBtn} m3-btn-xs self-start sm:self-center`}
                aria-label={`Download ${a.name} (${formatBytes(a.size)})`}
              >
                <DownloadCloud aria-hidden="true" />
                <span>{formatBytes(a.size)}</span>
              </a>
            </li>
          );
        })}
      </ul>

      {apks.length > 0 && (
        <p className="type-body-sm text-on-surface-variant">
          The TV apps are built for Android TV 11 (min SDK 30); Experience TV Home requires an Android TV (leanback)
          device.
        </p>
      )}

      <div className="m3-btn-group flex-wrap">
        {sums && (
          <a href={sums.browser_download_url} download="SHA256SUMS" className={`${quietBtn} m3-btn-xs`}>
            <FileCheck2 aria-hidden="true" />
            <span>SHA256SUMS</span>
          </a>
        )}
        {release.html_url && (
          <a href={release.html_url} target="_blank" rel="noopener noreferrer" className={`${quietBtn} m3-btn-xs`}>
            <span>Release notes</span>
            <ExternalLink aria-hidden="true" />
          </a>
        )}
      </div>
    </section>
  );
};

/* ------------------------------------------------------------------------------------------
 * Page
 * ---------------------------------------------------------------------------------------- */

export const ExperienceAppsCenter: React.FC<ExperienceAppsCenterProps> = ({
  onNavigateToExperienceUi,
  onNavigateToVerifier,
}) => {
  const appsState = useRelease(APPS_TAG);
  const tvState = useRelease(TV_TAG);
  const [filter, setFilter] = useState<AppCategory | 'all'>('all');

  const assets = useMemo(() => {
    const map = new Map<string, ReleaseAsset>();
    if (appsState.status === 'ok') for (const a of appsState.release.assets) map.set(a.name, a);
    return map;
  }, [appsState]);

  const live = appsState.status === 'ok';
  const zip = assets.get(APPS_ZIP);
  const zipSha = sha256Of(zip);
  const visible = filter === 'all' ? EXPERIENCE_APPS : EXPERIENCE_APPS.filter((a) => a.category === filter);
  const countFor = (id: AppCategory | 'all') =>
    id === 'all' ? EXPERIENCE_APPS.length : EXPERIENCE_APPS.filter((a) => a.category === id).length;

  return (
    <div className="space-y-8 sm:space-y-10 max-w-6xl mx-auto pb-24 text-on-surface">
      {onNavigateToExperienceUi && (
        <button
          type="button"
          onClick={onNavigateToExperienceUi}
          className="m3-btn-text m3-btn-xs -ml-3"
        >
          <ArrowLeft aria-hidden="true" />
          <span>Experience UI</span>
        </button>
      )}

      {/* Hero */}
      <section className="m3-pane rounded-shape-xl sm:rounded-shape-2xl p-6 sm:p-10">
        <div className="flex flex-col md:flex-row md:items-center gap-8">
          <div className="flex-1 space-y-4 min-w-0">
            <div className="m3-tag m3-tag-tertiary gap-2 pl-1 pr-3 py-1 type-label-lg">
              <OsLogo os="experienceui" size={20} loading="eager" />
              <span>Experience apps · {APPS_VERSION}</span>
            </div>
            <h1 className="type-headline-lg-emph sm:type-display-md-emph text-balance">15 apps for Android 9 and later</h1>
            <p className="type-body-lg text-on-surface-variant max-w-2xl">
              The Experience UI app suite, including Experience Desktop, as standalone APKs (min SDK 28, target SDK 30)
              with the One UI × glass design. They are made to run as system apps inside Experience UI (Android 11);
              on other phones they install and open, and anything that needs Android 10/11 APIs or Experience UI's system
              integration is disabled or limited, as noted on each app.
            </p>
            <div className="m3-btn-group flex-wrap">
              <a
                href={zip?.browser_download_url ?? appFileUrl(APPS_ZIP)}
                download={APPS_ZIP}
                className={`${primaryBtn} m3-btn-md`}
                aria-label={`Download all 15 apps as ${APPS_ZIP}${zip ? `, ${formatBytes(zip.size)}` : ''}`}
              >
                <DownloadCloud aria-hidden="true" />
                <span>Download all (zip){zip ? ` · ${formatBytes(zip.size)}` : ''}</span>
              </a>
              <a href={appFileUrl(APPS_SUMS)} download={APPS_SUMS} className={`${pillBtn} m3-btn-md`}>
                <FileCheck2 aria-hidden="true" />
                <span>SHA256SUMS</span>
              </a>
            </div>
            <div className="type-body-sm text-on-surface-variant space-y-2">
              {zipSha && (
                <div className="flex items-start gap-2 min-w-0">
                  <span className="shrink-0">Zip SHA-256</span>
                  <code className="font-mono break-all min-w-0">{zipSha}</code>
                  <CopyButton text={zipSha} label={`Copy SHA-256 of ${APPS_ZIP}`} />
                </div>
              )}
              <div role="status" aria-live="polite">
                {appsState.status === 'loading' && 'Reading sizes and checksums from GitHub…'}
                {live && 'Sizes and SHA-256 are read live from the GitHub release. Downloads start directly from GitHub.'}
                {(appsState.status === 'error' || appsState.status === 'missing') &&
                  'Sizes and checksums could not be read from GitHub right now, so none are shown. The download links still work.'}
              </div>
            </div>
          </div>
          <div className="m3-tile rounded-shape-xl hidden md:grid grid-cols-4 gap-3 shrink-0 p-5" aria-hidden="true">
            {EXPERIENCE_APPS.slice(0, 12).map((a) => (
              <AppIcon key={a.module} icon={a.icon} size={52} eager />
            ))}
          </div>
        </div>
      </section>

      {/* Filters */}
      <div
        role="group"
        aria-label="Filter apps by category"
        className="flex flex-wrap gap-2 max-w-full"
      >
        {APP_CATEGORIES.map((c) => {
          const active = filter === c.id;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => setFilter(c.id)}
              aria-pressed={active}
              className="m3-chip-filter shrink-0"
            >
              {active && <Check aria-hidden="true" />}
              {c.label} <span className="font-mono">{countFor(c.id)}</span>
            </button>
          );
        })}
      </div>

      {/* App grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 [&:has([aria-expanded=true])]:items-start">
        {visible.map((app) => (
          <AppCard
            key={app.module}
            app={app}
            asset={assets.get(app.file)}
            missing={live && !assets.has(app.file)}
            onNavigateToVerifier={onNavigateToVerifier}
          />
        ))}
      </div>

      {/* How to install */}
      <section
        aria-labelledby="install-heading"
        className="m3-pane p-5 sm:p-8 grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8"
      >
        <div className="space-y-3 min-w-0">
          <h2 id="install-heading" className="type-title-lg-emph flex items-center gap-3">
            <span className="m3-icon-well m3-shape-cookie w-12 h-12 bg-tertiary-container text-on-tertiary-container" aria-hidden="true">
              <Terminal className="w-5 h-5" />
            </span>
            <span>How to install</span>
          </h2>
          <ol className="list-decimal pl-5 type-body-md text-on-surface-variant space-y-2 marker:font-bold marker:text-primary">
            <li>Download one APK, or the zip with all 15 (extract it first).</li>
            <li>
              Check the file: compare its SHA-256 with the one shown on the card or in{' '}
              <a href={appFileUrl(APPS_SUMS)} download={APPS_SUMS} className="underline font-semibold rounded-shape-xs text-primary">
                SHA256SUMS
              </a>
              . In the extracted folder:
              <Command>sha256sum -c SHA256SUMS</Command>
            </li>
            <li>
              Open the APK on the phone. When Android asks, allow <strong>Install unknown apps</strong> for the browser or
              file manager you opened it from.
            </li>
            <li>
              Google Play Protect may warn about or offer to scan an app that does not come from the Play Store. These APKs
              are not distributed through Play; install anyway only if the checksum matches.
            </li>
            <li>
              Android may say the app was built for an older version of Android. That is only a notice (target SDK 30).
            </li>
            <li>
              From a computer instead, one app:
              <Command>adb install -r ExperienceCalculator.apk</Command>
              or all of them, in the extracted folder:
              <Command>{'for f in *.apk; do adb install -r "$f"; done'}</Command>
            </li>
          </ol>
        </div>

        <div className="space-y-3 min-w-0">
          <h3 className="type-title-lg-emph flex items-center gap-3">
            <span className="m3-icon-well w-12 h-12 rounded-shape-lg bg-success-container text-on-success-container" aria-hidden="true">
              <ShieldCheck className="w-5 h-5" />
            </span>
            <span>Updating</span>
          </h3>
          <ul className="list-disc pl-5 type-body-md text-on-surface-variant space-y-2 marker:text-primary">
            <li>
              The APKs are signed with a test key, not a store key, and each release build is signed with its own key. To
              install a newer build over an older one you may need to uninstall the old one first (which removes its data).
            </li>
            <li>
              On Experience UI for phones and tablets (the GSI and the Galaxy Tab S build) these apps are already built in
              as platform-signed system apps, so Android will not install these differently signed APKs over them. The
              built-in copies are updated by installing a newer Experience UI build: Experience Settings › System updates
              shows it, with the download, its SHA-256 and the flashing steps (it does not flash anything itself).
            </li>
            <li>
              The published APKs are launch-tested on an Android 11 emulator. Android 9 and 10 are supported by the build
              but not run-tested.
            </li>
          </ul>
          <div className="m3-btn-group flex-wrap pt-1">
            <a href={appFileUrl(APPS_README)} download={APPS_README} className={`${quietBtn} m3-btn-xs`}>
              <FileCheck2 aria-hidden="true" />
              <span>Release README</span>
            </a>
            <a href={APPS_SOURCE_URL} target="_blank" rel="noopener noreferrer" className={`${quietBtn} m3-btn-xs`}>
              <span>Source code</span>
              <ExternalLink aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      <TvSection state={tvState} />

      <p className="type-body-sm text-on-surface-variant px-1">
        App icons are each app's own adaptive launcher icon from its source, converted for the web.
      </p>
    </div>
  );
};
