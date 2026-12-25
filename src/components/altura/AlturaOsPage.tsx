/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  AppWindow,
  BookOpen,
  Check,
  CircleHelp,
  Copy,
  DownloadCloud,
  ExternalLink,
  FlaskConical,
  HardDrive,
  LayoutGrid,
  Monitor,
  Scale,
  ShieldCheck,
  Smartphone,
  TriangleAlert,
  Usb,
} from 'lucide-react';
import {
  ALTURA_APPS,
  ALTURA_BOOT_NOTE,
  ALTURA_BOOT_STEPS,
  ALTURA_CREDITS,
  ALTURA_VERSION,
  ALTURA_OS_Y9,
  ALTURA_Y9_KERNEL,
  ALTURA_Y9_KERNEL_NOTE,
  alturaDocs,
  alturaNotYetPublished,
  alturaSourceUrl,
  ALTURA_FAQ,
  ALTURA_FEATURES,
  ALTURA_INSTALL_TEST_HEADING,
  ALTURA_INSTALL_TEST_PLACEHOLDER,
  ALTURA_WHATS_NEW,
  ALTURA_KERNEL,
  ALTURA_LIMITATIONS,
  ALTURA_NAME,
  ALTURA_PHONES,
  ALTURA_REQUIREMENTS,
  ALTURA_STATUS,
  type AlturaSupport,
  alturaGuides,
  alturaIso,
  alturaIsoPattern,
  alturaReleaseUrl,
  newestAlturaRelease,
} from '../../data/alturaData';
import { formatBytes, sha256Of } from '../../data/experienceAppsData';
import { useReleaseList } from '../../lib/githubRelease';
import { bootTestLine, desktopOsReleaseView } from '../../lib/desktopOs';

interface AlturaOsPageProps {
  onNavigateToVerifier?: (expectedHash: string, filename: string) => void;
}

const asset = (file: string) => `${import.meta.env.BASE_URL}assets/altura/${file}`;

const GUIDE_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  usb: Usb,
  vm: AppWindow,
  install: HardDrive,
};

const SUPPORT_TAG: Record<AlturaSupport, string> = {
  native: 'm3-tag-success',
  many: 'm3-tag-warning',
  no: 'm3-tag-error',
};

const codeCls = 'font-mono px-1.5 py-0.5 rounded-shape-xs bg-surface-container-highest text-on-surface [overflow-wrap:anywhere]';

export const AlturaOsPage: React.FC<AlturaOsPageProps> = ({ onNavigateToVerifier }) => {
  const releaseList = useReleaseList();
  // the newest altura-os-<version> release, whichever version that is
  const newest = useMemo(() => newestAlturaRelease(releaseList), [releaseList]);
  const { state, version, tag } = newest;
  const releaseUrl = alturaReleaseUrl(tag);
  const guides = useMemo(() => alturaGuides(version), [version]);
  // docs and source of the release that is offered for download (never a tag that is not published yet)
  const docs = useMemo(() => alturaDocs(tag, version), [tag, version]);
  const sourceUrl = alturaSourceUrl(tag);
  const view = desktopOsReleaseView(state, alturaIsoPattern(version));
  const bootTest = state.status === 'ok' ? bootTestLine(state.release.body) : null;
  const installTest =
    state.status === 'ok' ? bootTestLine(state.release.body, ALTURA_INSTALL_TEST_HEADING, ALTURA_INSTALL_TEST_PLACEHOLDER) : null;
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
  const isoName = alturaIso(version);

  return (
    <div className="space-y-10 max-w-6xl mx-auto pb-24 text-on-surface">
      {/* Hero */}
      <div className="relative overflow-hidden rounded-shape-xl p-6 sm:p-10 bg-[radial-gradient(120%_140%_at_10%_0%,#2B2F7A_0%,#141B3D_45%,#0A0F24_100%)] text-[#F4F6FF] shadow-elevation-2">
        <div aria-hidden="true" className="absolute -right-24 -top-24 w-72 h-72 rounded-full bg-[#3CD6E8]/25 blur-3xl" />
        <div aria-hidden="true" className="absolute right-24 -bottom-28 w-80 h-80 rounded-full bg-[#F472B6]/20 blur-3xl" />
        <div className="relative flex flex-col sm:flex-row items-start sm:items-center gap-6">
          <img
            src={asset('mark.svg')}
            alt="Altura OS mark: an abstract A of two rounded strokes and a glass crossbar on a dark indigo tile"
            width={112}
            height={112}
            decoding="async"
            className="w-20 h-20 sm:w-28 sm:h-28 shrink-0 drop-shadow-xl"
          />
          <div className="space-y-3 min-w-0">
            <div className="inline-flex items-center gap-2 rounded-full px-3 py-1 type-label-lg bg-white/10 ring-1 ring-white/15 backdrop-blur">
              {ALTURA_NAME} {version} · Desktop · x86_64 PCs
            </div>
            <h1 className="type-headline-lg-emph sm:type-display-md-emph text-balance">A glass desktop OS for your PC, built on Linux.</h1>
            <p className="type-body-lg text-[#B8C2E6] max-w-2xl">
              {ALTURA_NAME} brings the Experience UI look to ordinary 64-bit PCs: its own desktop, a boot animation with your PC maker’s own
              logo in glass, a Linux {ALTURA_KERNEL.version} kernel built from kernel.org source, and Debian 13 underneath. It is not Android.
            </p>
          </div>
        </div>
      </div>

      {/* Honest status first */}
      <div role="note" className="rounded-shape-xl p-5 sm:p-6 bg-warning-container text-on-warning-container flex gap-4">
        <TriangleAlert className="w-6 h-6 shrink-0 mt-0.5" aria-hidden="true" />
        <div className="space-y-2 min-w-0">
          <h2 className="type-title-md-emph">Status</h2>
          <p className="type-body-md">{ALTURA_STATUS}</p>
          {bootTest && (
            <p className="type-body-md">
              <span className="type-body-md-emph">CI boot test (from the release notes): </span>
              <span className="[overflow-wrap:anywhere]">{bootTest}</span>
            </p>
          )}
          {installTest && (
            <p className="type-body-md">
              <span className="type-body-md-emph">CI install test (from the release notes): </span>
              <span className="[overflow-wrap:anywhere]">{installTest}</span>
            </p>
          )}
        </div>
      </div>

      {/* Release */}
      <div className="m3-pane p-5 sm:p-8 flex flex-col md:flex-row items-center gap-6 md:gap-8">
        <figure className="w-full md:w-[46%] max-w-[520px] shrink-0 space-y-2">
          <div className="aspect-video rounded-shape-xl overflow-hidden bg-[#0A0F24] shadow-elevation-2">
            <img
              src={asset('desktop-preview.webp')}
              alt="The Altura OS desktop: a dark glass taskbar at the bottom, a terminal window and the quick settings panel with Wi-Fi, dark mode, tablet mode and do not disturb"
              width={1280}
              height={720}
              decoding="async"
              className="w-full h-full object-cover"
            />
          </div>
          <figcaption className="type-label-md text-on-surface-variant">
            Development screenshot of the desktop in a headless compositor on a build machine; not the ISO and not a real PC
          </figcaption>
        </figure>

        <div className="flex-1 space-y-4 w-full min-w-0">
          <div>
            <div className="type-label-lg text-tertiary">Release · tag {tag}</div>
            <h2 className="type-headline-md-emph sm:type-headline-lg-emph mt-1">
              {ALTURA_NAME} {version}
            </h2>
            <div className="flex flex-wrap items-center gap-2 mt-2 type-body-sm text-on-surface-variant">
              <span className={`m3-tag ${statusTag.cls}`}>{statusTag.text}</span>
              <span>x86_64</span>
              <span>·</span>
              <span>Linux {ALTURA_KERNEL.version}</span>
              <span>·</span>
              <span>UEFI and BIOS</span>
            </div>
          </div>

          {view.kind === 'missing' && (
            <p className="type-body-md text-on-surface-variant">
              The release is built and published only by GitHub Actions, and only after its boot test passes. It has not been published yet;
              the link below opens it once it is.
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
            <div className="type-body-sm text-on-surface-variant space-y-1.5">
              <p>The ISO is split into {iso.length} parts (GitHub allows 2 GiB per file). Download every part, then join them:</p>
              <p>
                Windows (Command Prompt):{' '}
                <code className={codeCls}>
                  copy /b {iso.map((a) => a.name).join(' + ')} {isoName}
                </code>
              </p>
              <p>
                Linux:{' '}
                <code className={codeCls}>
                  cat {isoName}.part* &gt; {isoName}
                </code>
              </p>
              <p>
                Check every part against <span className="font-mono">SHA256SUMS</span> first. <span className="font-mono">SHA256SUMS</span>{' '}
                lists the parts, not the whole ISO: the SHA-256 of the joined ISO is in{' '}
                <span className="font-mono">JOIN-ISO.txt</span>.
              </p>
            </div>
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
                {iso.length > 1 ? (
                  <>
                    Check the joined ISO against the SHA-256 in <span className="font-mono">JOIN-ISO.txt</span> before you write it to a
                    USB stick.
                  </>
                ) : (
                  <>
                    Check the ISO against <span className="font-mono">SHA256SUMS</span> before you write it to a USB stick.
                  </>
                )}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* What changed, from the reports on 1.0 */}
      <div className="space-y-4">
        <div className="space-y-1">
          <h2 className="type-headline-sm-emph">New in {ALTURA_NAME} 1.1</h2>
          <p className="type-body-md text-on-surface-variant max-w-3xl">
            Fixes for the problems people reported after trying 1.0 on a real laptop. Like the rest of Altura OS, these changes have only been tested
            automatically and in virtual machines, not on real hardware.
          </p>
          {alturaNotYetPublished(version) && (
            <p className="type-body-md text-on-surface-variant max-w-3xl">
              {ALTURA_NAME} {ALTURA_VERSION} is not published yet: the download above is {ALTURA_NAME} {version}, which does not have these changes.
            </p>
          )}
        </div>
        <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {ALTURA_WHATS_NEW.map((f) => (
            <li key={f.title} className="m3-card-filled p-5 sm:p-6 space-y-2">
              <h3 className="type-title-md-emph">{f.title}</h3>
              <p className="type-body-md text-on-surface-variant">{f.body}</p>
            </li>
          ))}
        </ul>
      </div>

      {/* Features */}
      <div className="space-y-4">
        <h2 className="type-headline-sm-emph">What you get</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {ALTURA_FEATURES.map((f) => (
            <div key={f.title} className="m3-card-outlined p-5 sm:p-6 space-y-2">
              <h3 className="type-title-md-emph">{f.title}</h3>
              <p className="type-body-md text-on-surface-variant">{f.body}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Boot animation */}
      <div className="m3-pane p-5 sm:p-8 space-y-5">
        <div className="space-y-1">
          <h2 className="type-headline-sm-emph">Your PC maker’s logo, in glass</h2>
          <p className="type-body-md text-on-surface-variant max-w-3xl">{ALTURA_BOOT_NOTE}</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <figure className="space-y-2">
            <img
              src={asset('boot-preview-maker.webp')}
              alt="Boot animation preview: a made-up placeholder logo, the word MAKER, inside a frosted-glass card, with the line Example Maker Laptop 14 and a progress bar below, and Altura OS at the bottom"
              width={1280}
              height={720}
              loading="lazy"
              decoding="async"
              className="w-full h-auto rounded-shape-lg shadow-elevation-1"
            />
            <figcaption className="type-label-md text-on-surface-variant">
              With a firmware logo. Illustration: the real splash program fed a made-up placeholder logo, not any company’s logo
            </figcaption>
          </figure>
          <figure className="space-y-2">
            <img
              src={asset('boot-preview-fallback.webp')}
              alt="Boot animation preview without a firmware logo: the Altura OS mark inside the frosted-glass card"
              width={1280}
              height={720}
              loading="lazy"
              decoding="async"
              className="w-full h-auto rounded-shape-lg shadow-elevation-1"
            />
            <figcaption className="type-label-md text-on-surface-variant">Without a firmware logo: the Altura OS mark (rendered by the same program)</figcaption>
          </figure>
        </div>
        <ol className="list-decimal pl-5 type-body-md text-on-surface-variant space-y-2 max-w-3xl">
          {ALTURA_BOOT_STEPS.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
        <p className="type-body-sm text-on-surface-variant">Checked only in QEMU virtual machines (UEFI and BIOS firmware), never on a real PC.</p>
      </div>

      {/* Apps */}
      <div className="space-y-4">
        <div className="space-y-1">
          <h2 className="type-headline-sm-emph flex items-center gap-3">
            <span className="m3-icon-well m3-icon-well-primary" aria-hidden="true">
              <LayoutGrid className="w-5 h-5" />
            </span>
            <span>Apps: what runs, honestly</span>
          </h2>
          <p className="type-body-md text-on-surface-variant">Real Wine and Waydroid have not been run by us on a real PC yet.</p>
        </div>
        <div className="m3-pane overflow-hidden">
          <table className="w-full text-left type-body-sm border-collapse hidden md:table">
            <thead>
              <tr className="type-label-lg text-on-surface-variant">
                <th scope="col" className="px-5 py-3 w-[16%]">Kind</th>
                <th scope="col" className="px-5 py-3 w-[16%]">Works?</th>
                <th scope="col" className="px-5 py-3 w-[28%]">How</th>
                <th scope="col" className="px-5 py-3">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {ALTURA_APPS.map((a) => (
                <tr key={a.kind} className="align-top">
                  <th scope="row" className="px-5 py-3 type-body-md-emph">{a.kind}</th>
                  <td className="px-5 py-3">
                    <span className={`m3-tag ${SUPPORT_TAG[a.support]}`}>{a.label}</span>
                  </td>
                  <td className="px-5 py-3 text-on-surface-variant">{a.how}</td>
                  <td className="px-5 py-3 text-on-surface-variant">{a.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <ul className="md:hidden divide-y divide-outline-variant">
            {ALTURA_APPS.map((a) => (
              <li key={a.kind} className="p-4 space-y-1.5">
                <div className="flex items-center justify-between gap-3">
                  <span className="type-title-sm-emph">{a.kind}</span>
                  <span className={`m3-tag ${SUPPORT_TAG[a.support]}`}>{a.label}</span>
                </div>
                {a.how !== '—' && <p className="type-body-sm text-on-surface-variant">{a.how}</p>}
                <p className="type-body-sm text-on-surface-variant">{a.note}</p>
              </li>
            ))}
          </ul>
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
          {ALTURA_REQUIREMENTS.map((r) => (
            <div key={r.label} className="min-w-0">
              <dt className="type-label-lg text-on-surface-variant">{r.label}</dt>
              <dd className="type-body-md">{r.value}</dd>
            </div>
          ))}
        </dl>
      </div>

      {/* Try and install */}
      <div className="space-y-4">
        <h2 className="type-headline-sm-emph">Try it, install it</h2>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {guides.map((g) => {
            const Icon = GUIDE_ICONS[g.id] ?? Monitor;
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
                {g.warning && <p className="type-body-sm rounded-shape-md px-3 py-2 bg-error-container text-on-error-container">{g.warning}</p>}
              </div>
            );
          })}
        </div>
      </div>

      {/* Phones + limitations */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="m3-pane p-5 sm:p-6 space-y-3">
          <h2 className="type-title-lg-emph flex items-center gap-3">
            <span className="m3-icon-well m3-icon-well-surface" aria-hidden="true">
              <Smartphone className="w-5 h-5" />
            </span>
            <span>Phones</span>
          </h2>
          <p className="type-body-md text-on-surface-variant">{ALTURA_PHONES}</p>
          <p className="type-body-md text-on-surface-variant">{ALTURA_OS_Y9.note}</p>
          <div className="flex flex-wrap gap-x-2">
            <a href={ALTURA_OS_Y9.url} target="_blank" rel="noopener noreferrer" className="m3-btn-text m3-btn-xs -ml-3 max-w-full whitespace-normal">
              {ALTURA_OS_Y9.name} <ExternalLink />
            </a>
            <a href={ALTURA_OS_Y9.install} target="_blank" rel="noopener noreferrer" className="m3-btn-text m3-btn-xs max-w-full whitespace-normal">
              Install guide <ExternalLink />
            </a>
          </div>
          <p className="type-body-md text-on-surface-variant">{ALTURA_Y9_KERNEL_NOTE}</p>
          <a href={ALTURA_Y9_KERNEL.url} target="_blank" rel="noopener noreferrer" className="m3-btn-text m3-btn-xs -ml-3 max-w-full whitespace-normal">
            {ALTURA_Y9_KERNEL.name} <ExternalLink />
          </a>
        </div>
        <div className="m3-pane p-5 sm:p-6 space-y-3">
          <h2 className="type-title-lg-emph flex items-center gap-3">
            <span className="m3-icon-well m3-icon-well-surface" aria-hidden="true">
              <FlaskConical className="w-5 h-5" />
            </span>
            <span>Known limitations</span>
          </h2>
          <ul className="list-disc pl-5 space-y-2 type-body-md text-on-surface-variant">
            {ALTURA_LIMITATIONS.map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
        </div>
      </div>

      {/* FAQ */}
      <div className="space-y-4">
        <h2 className="type-headline-sm-emph flex items-center gap-3">
          <CircleHelp className="w-6 h-6 text-on-surface-variant" aria-hidden="true" />
          <span>Questions</span>
        </h2>
        <div className="space-y-3">
          {ALTURA_FAQ.map((f) => (
            <details key={f.q} className="m3-card-outlined group px-5 py-4">
              <summary className="type-title-sm-emph cursor-pointer list-none flex items-center justify-between gap-4 [&::-webkit-details-marker]:hidden">
                <span>{f.q}</span>
                <span aria-hidden="true" className="text-on-surface-variant transition-transform group-open:rotate-45 text-xl leading-none">
                  +
                </span>
              </summary>
              <p className="type-body-md text-on-surface-variant pt-3">{f.a}</p>
            </details>
          ))}
        </div>
      </div>

      {/* Docs + credits */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="m3-card-outlined p-5 sm:p-6 space-y-3">
          <h2 className="type-title-md-emph flex items-center gap-3">
            <BookOpen className="w-5 h-5 text-on-surface-variant" aria-hidden="true" />
            <span>Documentation</span>
          </h2>
          <ul className="space-y-1">
            {docs.map((d) => (
              <li key={d.href}>
                <a href={d.href} target="_blank" rel="noopener noreferrer" className="m3-btn-text m3-btn-xs -ml-3 max-w-full whitespace-normal">
                  {d.label} <ExternalLink />
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className="m3-card-outlined p-5 sm:p-6 space-y-3">
          <h2 className="type-title-md-emph flex items-center gap-3">
            <Scale className="w-5 h-5 text-on-surface-variant" aria-hidden="true" />
            <span>Credits and licences</span>
          </h2>
          <p className="type-body-md text-on-surface-variant">{ALTURA_CREDITS}</p>
          <p className="type-body-sm text-on-surface-variant [overflow-wrap:anywhere]">
            Kernel source: <span className="font-mono">linux-{ALTURA_KERNEL.version}.tar.xz</span>, SHA-256{' '}
            <span className="font-mono">{ALTURA_KERNEL.sha256}</span>
          </p>
          <a href={sourceUrl} target="_blank" rel="noopener noreferrer" className="m3-btn-text m3-btn-xs -ml-3 max-w-full whitespace-normal">
            Altura OS source <ExternalLink />
          </a>
        </div>
      </div>
    </div>
  );
};
