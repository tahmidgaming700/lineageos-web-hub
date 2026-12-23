/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  AppWindow,
  Check,
  Copy,
  DownloadCloud,
  ExternalLink,
  FlaskConical,
  HardDrive,
  Monitor,
  PackageMinus,
  RefreshCw,
  Scale,
  ShieldCheck,
  TriangleAlert,
  Usb,
} from 'lucide-react';
import {
  DESKTOP_OS_ART,
  DESKTOP_OS_BASE,
  DESKTOP_OS_CREDITS,
  DESKTOP_OS_LIMITATIONS,
  DESKTOP_OS_NAME,
  DESKTOP_OS_REMOVED,
  DESKTOP_OS_REQUIREMENTS,
  DESKTOP_OS_SECURITY,
  DESKTOP_OS_SOURCE_URL,
  DESKTOP_OS_STATUS,
  desktopOsHighlights,
  desktopOsIso,
  desktopOsIsoPattern,
  desktopOsReleaseUrl,
  desktopOsTry,
  newestDesktopOsRelease,
} from '../../data/experienceDesktopOsData';
import { formatBytes, sha256Of } from '../../data/experienceAppsData';
import { useReleaseList } from '../../lib/githubRelease';
import { bootTestLine, desktopOsReleaseView } from '../../lib/desktopOs';

interface ExperienceDesktopOsPageProps {
  onNavigateToVerifier?: (expectedHash: string, filename: string) => void;
}

const asset = (file: string) => `${import.meta.env.BASE_URL}assets/desktopos/${file}`;

const TRY_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  usb: Usb,
  vm: AppWindow,
  install: HardDrive,
  upgrade: RefreshCw,
};

export const ExperienceDesktopOsPage: React.FC<ExperienceDesktopOsPageProps> = ({ onNavigateToVerifier }) => {
  const releaseList = useReleaseList();
  // the newest experience-desktop-os-<version> release, whichever version that is
  const newest = useMemo(() => newestDesktopOsRelease(releaseList), [releaseList]);
  const { state, version, tag } = newest;
  const releaseUrl = desktopOsReleaseUrl(tag);
  const guides = useMemo(() => desktopOsTry(version), [version]);
  const highlights = useMemo(() => desktopOsHighlights(version), [version]);
  const view = desktopOsReleaseView(state, desktopOsIsoPattern(version));
  const bootTest = state.status === 'ok' ? bootTestLine(state.release.body) : null;
  const [copied, setCopied] = useState<string | null>(null);

  const copy = (text: string) => {
    navigator.clipboard?.writeText(text).then(
      () => {
        setCopied(text);
        setTimeout(() => setCopied(null), 2000);
      },
      () => undefined
    );
  };

  const statusTag =
    view.kind === 'published'
      ? { cls: 'm3-tag-success', text: view.prerelease ? `Pre-release · ${view.date ?? ''}`.trim() : `Released · ${view.date ?? ''}`.trim() }
      : view.kind === 'missing'
        ? { cls: 'm3-tag-warning', text: 'Not published yet' }
        : view.kind === 'loading'
          ? { cls: 'm3-tag-outline', text: 'Checking GitHub…' }
          : { cls: 'm3-tag-outline', text: 'Release status unavailable' };

  const iso = view.kind === 'published' ? view.iso : [];
  const isoSha = iso.length === 1 ? sha256Of(iso[0]) : undefined;

  return (
    <div className="space-y-10 max-w-6xl mx-auto pb-24 text-on-surface">
      {/* Hero */}
      <div className="space-y-4">
        <div className="m3-tag m3-tag-tertiary gap-2 pl-1 pr-3 py-1 type-label-lg">
          <img src={asset('mark.svg')} alt="" width={20} height={20} decoding="async" className="w-5 h-5" />
          <span>{DESKTOP_OS_NAME} · Android 13 for PCs</span>
        </div>
        <h1 className="type-headline-lg-emph sm:type-display-md-emph text-balance">
          Experience on your PC: a desktop OS built on Android 13.
        </h1>
        <p className="type-body-lg text-on-surface-variant max-w-2xl">
          {DESKTOP_OS_NAME} {version} runs on ordinary 64-bit PCs. It is {DESKTOP_OS_BASE.name} ({DESKTOP_OS_BASE.android}) with
          Experience’s own desktop shell, the Experience apps and Experience boot artwork. No Google apps. Try it live from a USB stick or in a
          virtual machine, or install it to a disk.
        </p>
      </div>

      {/* Honest status first */}
      <div role="note" className="rounded-shape-xl p-5 sm:p-6 bg-warning-container text-on-warning-container flex gap-4">
        <TriangleAlert className="w-6 h-6 shrink-0 mt-0.5" aria-hidden="true" />
        <div className="space-y-2 min-w-0">
          <h2 className="type-title-md-emph">Status</h2>
          <p className="type-body-md">{DESKTOP_OS_STATUS}</p>
          {bootTest && (
            <p className="type-body-md">
              <span className="type-body-md-emph">CI boot test (from the release notes): </span>
              <span className="[overflow-wrap:anywhere]">{bootTest}</span>
            </p>
          )}
        </div>
      </div>

      {/* Release */}
      <div className="m3-pane p-5 sm:p-8 flex flex-col md:flex-row items-center gap-6 md:gap-8">
        <figure className="w-full md:w-[44%] max-w-[480px] shrink-0 space-y-2">
          <div className="aspect-[3/2] rounded-shape-xl overflow-hidden bg-[#05070D] shadow-elevation-2">
            <img
              src={asset('boot-animation.webp')}
              alt="Boot animation: the four Experience shapes spring in, turn and morph above the word Experience"
              width={480}
              height={320}
              decoding="async"
              className="w-full h-full object-cover"
            />
          </div>
          <figcaption className="type-label-md text-on-surface-variant">Boot animation (drawn from code; shortened loop)</figcaption>
        </figure>

        <div className="flex-1 space-y-4 w-full min-w-0">
          <div>
            <div className="type-label-lg text-tertiary">Release · tag {tag}</div>
            <h2 className="type-headline-md-emph sm:type-headline-lg-emph mt-1">
              {DESKTOP_OS_NAME} {version}
            </h2>
            <div className="flex flex-wrap items-center gap-2 mt-2 type-body-sm text-on-surface-variant">
              <span className={`m3-tag ${statusTag.cls}`}>{statusTag.text}</span>
              <span>x86_64</span>
              <span>·</span>
              <span>{DESKTOP_OS_BASE.android}</span>
              <span>·</span>
              <span>UEFI and BIOS</span>
            </div>
          </div>

          {view.kind === 'missing' && (
            <p className="type-body-md text-on-surface-variant">
              The release is built and published only by GitHub Actions. It has not been published yet; the link below opens it once it is.
            </p>
          )}

          <div className="m3-btn-group flex-wrap pt-1">
            {iso.length === 1 ? (
              <a href={iso[0].browser_download_url} download={iso[0].name} className="m3-btn-filled">
                <DownloadCloud />
                <span>Download ISO ({formatBytes(iso[0].size)})</span>
              </a>
            ) : (
              <a href={releaseUrl} target="_blank" rel="noopener noreferrer" className="m3-btn-filled">
                <DownloadCloud />
                <span>Download from GitHub</span>
              </a>
            )}
            {iso.length === 1 && (
              <a href={releaseUrl} target="_blank" rel="noopener noreferrer" className="m3-btn-tonal">
                <span>Release notes</span>
                <ExternalLink />
              </a>
            )}
            {isoSha && onNavigateToVerifier && (
              <button type="button" onClick={() => onNavigateToVerifier(isoSha, iso[0].name)} className="m3-btn-tonal">
                <ShieldCheck />
                <span>Verify SHA-256</span>
              </button>
            )}
            {isoSha && (
              <button
                type="button"
                onClick={() => copy(isoSha)}
                className="m3-icon-btn-outlined"
                title="Copy the ISO’s SHA-256"
                aria-label="Copy the ISO’s SHA-256"
              >
                {copied === isoSha ? <Check className="text-success" /> : <Copy />}
              </button>
            )}
          </div>

          {iso.length > 1 && (
            <p className="type-body-sm text-on-surface-variant">
              The ISO is split into {iso.length} parts (GitHub allows 2 GiB per file). Download every part, then join them:{' '}
              <code className="font-mono px-1.5 py-0.5 rounded-shape-xs bg-surface-container-highest text-on-surface [overflow-wrap:anywhere]">
                cat {desktopOsIso(version)}.part* &gt; {desktopOsIso(version)}
              </code>
            </p>
          )}

          {view.kind === 'published' && view.assets.length > 0 && (
            <div className="pt-2 space-y-2">
              <div className="type-label-md text-on-surface-variant">All files in this release (live from GitHub)</div>
              <ul className="m3-tile type-body-sm divide-y divide-outline-variant overflow-hidden">
                {view.assets.map((a) => (
                  <li key={a.name} className="flex items-center justify-between gap-3 pl-4 pr-2 py-1.5">
                    <span className="font-mono min-w-0 [overflow-wrap:anywhere] sm:truncate">{a.name}</span>
                    <span className="shrink-0 flex items-center gap-2">
                      <span className="text-on-surface-variant">{formatBytes(a.size)}</span>
                      <a href={a.browser_download_url} download={a.name} className="m3-btn-text m3-btn-xs">
                        Download
                      </a>
                    </span>
                  </li>
                ))}
              </ul>
              <p className="type-body-sm text-on-surface-variant">
                Check the ISO against <span className="font-mono">SHA256SUMS</span> before you write it to a USB stick.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Highlights */}
      <div className="space-y-4">
        <h2 className="type-headline-sm-emph">What you get</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {highlights.map((h) => (
            <div key={h.title} className="m3-card-outlined p-5 sm:p-6 space-y-2">
              <h3 className="type-title-md-emph">{h.title}</h3>
              <p className="type-body-md text-on-surface-variant">{h.body}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Artwork */}
      <div className="space-y-4">
        <div className="space-y-1">
          <h2 className="type-headline-sm-emph">The Experience look</h2>
          <p className="type-body-md text-on-surface-variant">
            Original artwork drawn from code, and the boot menu as a virtual machine shows it. None of these is a photo or screenshot of a real PC.
          </p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
          <figure className="lg:col-span-3 m3-card-outlined p-3 space-y-2">
            <img
              src={asset('boot-menu.webp')}
              alt="UEFI boot menu: the Experience mark and name above a rounded menu with the Live, Install and options entries, the Live entry selected"
              width={1024}
              height={768}
              loading="lazy"
              decoding="async"
              className="w-full h-auto rounded-shape-lg"
            />
            <figcaption className="type-label-md text-on-surface-variant px-1">UEFI boot menu of the ISO, captured from GRUB in a QEMU virtual machine (OVMF firmware) by the boot test tooling; not a real PC</figcaption>
          </figure>
          <div className="lg:col-span-2 grid grid-cols-2 gap-3 content-start">
            {DESKTOP_OS_ART.map((a) => (
              <figure key={a.src} className="space-y-1.5">
                <img
                  src={asset(a.src)}
                  alt={a.alt}
                  width={a.width}
                  height={a.height}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-auto rounded-shape-md shadow-elevation-1"
                />
                <figcaption className="type-label-md text-on-surface-variant">{a.caption}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </div>

      {/* Requirements */}
      <div className="m3-pane p-5 sm:p-6 space-y-4">
        <h2 className="type-title-lg-emph flex items-center gap-3">
          <span className="m3-icon-well m3-icon-well-primary" aria-hidden="true">
            <Monitor className="w-5 h-5" />
          </span>
          <span>System requirements</span>
        </h2>
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
          {DESKTOP_OS_REQUIREMENTS.map((r) => (
            <div key={r.label} className="min-w-0">
              <dt className="type-label-lg text-on-surface-variant">{r.label}</dt>
              <dd className="type-body-md">{r.value}</dd>
            </div>
          ))}
        </dl>
      </div>

      {/* Try and install */}
      <div className="space-y-4">
        <h2 className="type-headline-sm-emph">Try it, install it, upgrade it</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {guides.map((g) => {
            const Icon = TRY_ICONS[g.id] ?? Monitor;
            return (
              <div key={g.id} className="m3-pane p-5 sm:p-6 space-y-3 min-w-0">
                <h3 className="type-title-md-emph flex items-center gap-3">
                  <span className="m3-icon-well m3-icon-well-tertiary" aria-hidden="true">
                    <Icon className="w-5 h-5" />
                  </span>
                  <span>{g.title}</span>
                </h3>
                <ol className="list-decimal pl-5 type-body-md text-on-surface-variant space-y-2 [overflow-wrap:anywhere]">
                  {g.steps.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ol>
                {g.warning && (
                  <p className="type-body-sm rounded-shape-md px-3 py-2 bg-error-container text-on-error-container">{g.warning}</p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Removed + limitations */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="m3-pane p-5 sm:p-6 space-y-3">
          <h2 className="type-title-lg-emph flex items-center gap-3">
            <span className="m3-icon-well m3-icon-well-surface" aria-hidden="true">
              <PackageMinus className="w-5 h-5" />
            </span>
            <span>Removed from the base</span>
          </h2>
          <ul className="space-y-2">
            {DESKTOP_OS_REMOVED.map((r) => (
              <li key={r.item} className="type-body-md">
                <span className="type-body-md-emph">{r.item}</span>
                <span className="text-on-surface-variant"> — {r.why}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="m3-pane p-5 sm:p-6 space-y-3">
          <h2 className="type-title-lg-emph flex items-center gap-3">
            <span className="m3-icon-well m3-icon-well-surface" aria-hidden="true">
              <FlaskConical className="w-5 h-5" />
            </span>
            <span>Known limitations</span>
          </h2>
          <ul className="list-disc pl-5 space-y-2 type-body-md text-on-surface-variant">
            {DESKTOP_OS_LIMITATIONS.map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
        </div>
      </div>

      {/* Security of the base */}
      <div className="m3-pane p-5 sm:p-6 space-y-3">
        <h2 className="type-title-lg-emph flex items-center gap-3">
          <span className="m3-icon-well m3-icon-well-surface" aria-hidden="true">
            <TriangleAlert className="w-5 h-5" />
          </span>
          <span>Before you install: security of the base</span>
        </h2>
        <ul className="list-disc pl-5 space-y-2 type-body-md text-on-surface-variant">
          {DESKTOP_OS_SECURITY.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      </div>

      {/* Credits */}
      <div className="m3-card-outlined p-5 sm:p-6 space-y-3">
        <h2 className="type-title-md-emph flex items-center gap-3">
          <Scale className="w-5 h-5 text-on-surface-variant" aria-hidden="true" />
          <span>Credits and licences</span>
        </h2>
        <p className="type-body-md text-on-surface-variant">{DESKTOP_OS_CREDITS}</p>
        <p className="type-body-sm text-on-surface-variant [overflow-wrap:anywhere]">
          Base ISO: <span className="font-mono">{DESKTOP_OS_BASE.file}</span>, SHA-256{' '}
          <span className="font-mono">{DESKTOP_OS_BASE.sha256}</span>
        </p>
        <a href={DESKTOP_OS_SOURCE_URL} target="_blank" rel="noopener noreferrer" className="m3-btn-text m3-btn-xs -ml-3 max-w-full whitespace-normal">
          Source, remaster tooling and release notes <ExternalLink />
        </a>
      </div>
    </div>
  );
};
