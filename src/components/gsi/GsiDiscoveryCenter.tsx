import React, { useState, useEffect } from 'react';
import {
  Search,
  DownloadCloud,
  ExternalLink,
  ShieldAlert,
  Cpu,
  FileArchive,
  Copy,
  Check,
  AlertCircle,
  HelpCircle,
} from 'lucide-react';
import { GsiRelease } from '../../types';
import { fetchGsiReleases } from '../../lib/api';
import { OsLogo } from '../brand/OsLogo';

interface GsiDiscoveryCenterProps {
  onNavigateToLab: () => void;
  onNavigateToVerifier: (hash: string, filename: string) => void;
}

export const GsiDiscoveryCenter: React.FC<GsiDiscoveryCenterProps> = ({
  onNavigateToLab,
  onNavigateToVerifier,
}) => {
  const [releases, setReleases] = useState<GsiRelease[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [archFilter, setArchFilter] = useState<string>('all');
  const [variantFilter, setVariantFilter] = useState<string>('all');
  const [copiedHash, setCopiedHash] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    setLoading(true);

    fetchGsiReleases({
      arch: archFilter !== 'all' ? archFilter : undefined,
      variant: variantFilter !== 'all' ? variantFilter : undefined,
    })
      .then((data) => {
        if (mounted) {
          setReleases(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        console.warn('GSI release fetch error:', err);
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [archFilter, variantFilter]);

  const handleCopy = (hash: string) => {
    navigator.clipboard.writeText(hash);
    setCopiedHash(hash);
    setTimeout(() => setCopiedHash(null), 2000);
  };


  // Filter chip row (visual only): scrolls on phones, wraps from sm up.
  const chipRow =
    'flex items-center gap-2 overflow-x-auto sm:overflow-visible sm:flex-wrap py-1 max-w-full [scrollbar-width:none] [&::-webkit-scrollbar]:hidden';
  const legendCode = 'font-mono font-bold text-primary';

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12 text-on-surface">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-2">
          <h1 className="type-headline-md-emph sm:type-headline-lg-emph text-on-surface flex items-center gap-3">
            <span className="m3-icon-well m3-icon-well-surface w-12 h-12 rounded-shape-lg" aria-hidden="true">
              <OsLogo os="android" size={28} loading="eager" alt="Android robot logo" />
            </span>
            <span>Community GSI Discovery</span>
          </h1>
          <p className="type-body-md sm:type-body-lg text-on-surface-variant">
            Generic System Images based on LineageOS and Project Treble by AndyYan and ponces.
          </p>
        </div>

        <button
          onClick={onNavigateToLab}
          className="m3-btn-filled self-start sm:self-auto shrink-0"
        >
          <Cpu />
          <span>Launch Compatibility Lab</span>
        </button>
      </div>

      {/* Critical GSI Warning */}
      <div className="rounded-shape-xl bg-warning-container text-on-warning-container p-4 sm:p-6 flex items-start gap-4">
        <ShieldAlert className="w-6 h-6 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <div className="type-title-sm-emph">Hardware & Bootability Disclaimer</div>
          <p className="type-body-md">
            An architecture match (e.g. ARM64) <strong>does NOT guarantee</strong> that a Generic System Image will boot or that hardware components (cellular modem, cameras, fingerprint, audio) will function properly. GSIs depend on proper vendor HAL/VNDK implementations. Devices with Dynamic Partitions require flashing via <code className="px-1.5 py-0.5 rounded-shape-xs bg-surface-container-highest text-on-surface font-mono type-body-sm">fastbootd</code>, NOT standard bootloader fastboot.
          </p>
        </div>
      </div>

      {/* Filter Segmented Controls */}
      <div className="m3-pane p-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        {/* Architecture */}
        <div className="flex flex-wrap items-center gap-2 min-w-0 max-w-full">
          <span className="type-label-lg text-on-surface-variant">Architecture:</span>
          <div className={chipRow}>
            {['all', 'arm64', 'arm', 'x86_64'].map((arch) => (
              <button
                key={arch}
                aria-pressed={archFilter === arch}
                onClick={() => setArchFilter(arch)}
                className={`m3-chip-filter shrink-0 ${arch === 'all' ? '' : 'uppercase'}`}
              >
                {archFilter === arch && <Check aria-hidden="true" />}
                {arch === 'all' ? 'All' : arch}
              </button>
            ))}
          </div>
        </div>

        {/* Variant */}
        <div className="flex flex-wrap items-center gap-2 min-w-0 max-w-full">
          <span className="type-label-lg text-on-surface-variant">Variant:</span>
          <div className={chipRow}>
            {[
              { id: 'all', label: 'All' },
              { id: 'bgn', label: 'bgN (GApps)' },
              { id: 'bvn', label: 'bvN (Vanilla)' },
              { id: 'vndklite', label: 'vndklite' },
            ].map((v) => (
              <button
                key={v.id}
                aria-pressed={variantFilter === v.id}
                onClick={() => setVariantFilter(v.id)}
                className="m3-chip-filter shrink-0"
              >
                {variantFilter === v.id && <Check aria-hidden="true" />}
                {v.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Nomenclature Guide Accordion */}
      <div className="m3-pane p-4 sm:p-6 space-y-4">
        <div className="type-title-md-emph text-on-surface flex items-center gap-3">
          <span className="m3-icon-well m3-icon-well-tertiary" aria-hidden="true">
            <HelpCircle className="w-5 h-5" />
          </span>
          <span>Understanding Treble GSI Variant Codes (e.g. arm64_bgN)</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 type-body-md text-on-surface-variant">
          <div className="m3-tile p-4">
            <strong className="type-title-sm-emph text-on-surface">1st Letter (Partition Type):</strong><br />
            <code className={legendCode}>a</code> = A-only (legacy Android 8.0/9 devices)<br />
            <code className={legendCode}>b</code> = A/B (all Android 10+ and modern system-as-root devices)
          </div>
          <div className="m3-tile p-4">
            <strong className="type-title-sm-emph text-on-surface">2nd Letter (GApps Suite):</strong><br />
            <code className={legendCode}>v</code> = Vanilla (pure AOSP/LOS, no Google services)<br />
            <code className={legendCode}>g</code> = GApps bundled included
          </div>
          <div className="m3-tile p-4">
            <strong className="type-title-sm-emph text-on-surface">3rd Letter (Superuser / Root):</strong><br />
            <code className={legendCode}>N</code> = Non-SU (standard unrooted, passes basic Play Integrity)<br />
            <code className={legendCode}>S</code> = Superuser included (phh-su)
          </div>
        </div>
      </div>

      {/* Loading state */}
      {loading && (
        <div className="m3-pane p-12 flex flex-col items-center gap-4 text-center type-body-md text-on-surface-variant">
          <div className="m3-progress-wavy w-40" aria-hidden="true" />
          <div>Querying community GSI release repositories...</div>
        </div>
      )}

      {/* Releases List */}
      {!loading && releases.length > 0 && (
        <div className="space-y-6">
          {releases.map((rel) => (
            <div
              key={rel.id}
              className="m3-pane p-4 sm:p-6 space-y-4 motion-safe:animate-m3-fade-in"
            >
              {/* Release Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-outline-variant">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="type-title-lg-emph text-on-surface">
                      {rel.name}
                    </span>
                    {rel.lineage_version && (
                      <span className="m3-tag">
                        {rel.lineage_version}
                      </span>
                    )}
                  </div>
                  <div className="type-body-md text-on-surface-variant mt-1">
                    Maintainer: <strong className="text-on-surface">{rel.maintainer}</strong> · {rel.android_version}
                  </div>
                </div>

                <a
                  href={rel.html_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="m3-btn-outlined m3-btn-xs self-start sm:self-auto"
                >
                  <span>GitHub Release Page</span>
                  <ExternalLink />
                </a>
              </div>

              {/* Release Notes */}
              {rel.body && (
                <p className="m3-tile type-body-md text-on-surface-variant whitespace-pre-line line-clamp-8 break-words [overflow-wrap:anywhere] p-4">
                  {rel.body}
                </p>
              )}

              {/* Assets list */}
              <div className="space-y-3">
                <div className="type-title-sm-emph text-on-surface-variant">
                  Downloadable system image assets ({rel.assets.length})
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {rel.assets.map((asset) => {
                    const sizeMb = (asset.size / (1024 * 1024)).toFixed(0);
                    return (
                      <div
                        key={asset.name}
                        className="m3-card-outlined p-4 flex flex-col justify-between gap-3"
                      >
                        <div className="space-y-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <span className="type-title-sm-emph text-primary">
                              {asset.variant}
                            </span>
                            <span className="m3-tag font-mono">
                              {asset.architecture.toUpperCase()} · {sizeMb} MB
                            </span>
                          </div>

                          <div className="font-mono type-body-md-emph text-on-surface truncate" title={asset.name}>
                            {asset.name}
                          </div>
                        </div>

                        {/* Hash & Download Actions */}
                        <div className="flex items-center justify-between gap-2 pt-3 border-t border-outline-variant">
                          {asset.sha256 ? (
                            <button
                              onClick={() => handleCopy(asset.sha256!)}
                              className="m3-btn-text m3-btn-xs"
                              title="Copy SHA-256 digest"
                            >
                              {copiedHash === asset.sha256 ? (
                                <>
                                  <Check className="text-success" />
                                  <span>Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy />
                                  <span>Copy Hash</span>
                                </>
                              )}
                            </button>
                          ) : (
                            <span className="type-body-sm text-on-surface-variant">Digest unlisted</span>
                          )}

                          <a
                            href={asset.browser_download_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="m3-btn-tonal m3-btn-xs"
                          >
                            <DownloadCloud />
                            <span>Download</span>
                          </a>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && releases.length === 0 && (
        <div className="m3-pane py-12 px-6 flex flex-col items-center gap-4 text-center">
          <div className="m3-shape-cookie w-20 h-20 bg-secondary-container text-on-secondary-container flex items-center justify-center" aria-hidden="true">
            <FileArchive className="w-8 h-8" />
          </div>
          <p className="type-title-md-emph text-on-surface">No GSI releases matched the selected filters.</p>
          <button
            onClick={() => {
              setArchFilter('all');
              setVariantFilter('all');
            }}
            className="m3-btn-tonal"
          >
            Reset Filters
          </button>
        </div>
      )}
    </div>
  );
};
