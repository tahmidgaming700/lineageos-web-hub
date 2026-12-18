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


  // Segmented filter pill (visual only).
  const segBtn = (active: boolean) =>
    `px-3 py-1.5 rounded-full border text-[11px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
      active
        ? 'glass-selected text-slate-900 dark:text-white'
        : 'border-transparent text-slate-600 dark:text-[#a1a8b3] hover:bg-white/55 dark:hover:bg-white/[0.06] hover:text-slate-900 dark:hover:text-white'
    }`;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            <OsLogo os="android" size={28} loading="eager" alt="Android robot logo" />
            <span>Community GSI Discovery</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-[#a1a8b3]">
            Generic System Images based on LineageOS and Project Treble by AndyYan and ponces.
          </p>
        </div>

        <button
          onClick={onNavigateToLab}
          className="glass-btn-primary self-start sm:self-auto px-4 py-2.5 text-xs font-bold"
        >
          <Cpu className="w-4 h-4" />
          <span>Launch Compatibility Lab</span>
        </button>
      </div>

      {/* Critical GSI Warning */}
      <div className="glass rounded-[1.5rem] bg-amber-50/80 dark:bg-amber-400/[0.08] border-amber-500/35 dark:border-amber-300/20 p-4 sm:p-5 flex items-start gap-4 text-amber-950 dark:text-amber-100 text-xs">
        <ShieldAlert className="w-5 h-5 shrink-0 text-amber-700 dark:text-amber-300 mt-0.5" />
        <div className="space-y-1 leading-relaxed text-amber-900 dark:text-amber-200">
          <div className="font-bold text-sm text-amber-950 dark:text-amber-100">Hardware & Bootability Disclaimer</div>
          <p>
            An architecture match (e.g. ARM64) <strong>does NOT guarantee</strong> that a Generic System Image will boot or that hardware components (cellular modem, cameras, fingerprint, audio) will function properly. GSIs depend on proper vendor HAL/VNDK implementations. Devices with Dynamic Partitions require flashing via <code className="px-1.5 py-0.5 bg-amber-500/15 dark:bg-amber-300/15 border border-amber-600/20 dark:border-amber-300/20 rounded-md font-mono text-[11px]">fastbootd</code>, NOT standard bootloader fastboot.
          </p>
        </div>
      </div>

      {/* Filter Segmented Controls */}
      <div className="glass rounded-[1.5rem] p-3 sm:p-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-3 text-xs">
        {/* Architecture */}
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <span className="font-semibold text-slate-700 dark:text-slate-300 pl-1">Architecture:</span>
          <div className="glass-inset flex items-center gap-0.5 p-1 rounded-full max-w-full overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {['all', 'arm64', 'arm', 'x86_64'].map((arch) => (
              <button
                key={arch}
                onClick={() => setArchFilter(arch)}
                className={`${segBtn(archFilter === arch)} uppercase`}
              >
                {arch === 'all' ? 'All' : arch}
              </button>
            ))}
          </div>
        </div>

        {/* Variant */}
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <span className="font-semibold text-slate-700 dark:text-slate-300 pl-1">Variant:</span>
          <div className="glass-inset flex items-center gap-0.5 p-1 rounded-full max-w-full overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {[
              { id: 'all', label: 'All' },
              { id: 'bgn', label: 'bgN (GApps)' },
              { id: 'bvn', label: 'bvN (Vanilla)' },
              { id: 'vndklite', label: 'vndklite' },
            ].map((v) => (
              <button
                key={v.id}
                onClick={() => setVariantFilter(v.id)}
                className={segBtn(variantFilter === v.id)}
              >
                {v.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Nomenclature Guide Accordion */}
      <div className="glass p-5 sm:p-6 text-xs text-slate-700 dark:text-slate-300 space-y-3">
        <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
          <HelpCircle className="w-4 h-4 text-teal-700 dark:text-teal-300" />
          <span>Understanding Treble GSI Variant Codes (e.g. arm64_bgN)</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-[11px] leading-relaxed">
          <div className="glass-inset p-3.5 rounded-2xl">
            <strong className="text-slate-900 dark:text-white">1st Letter (Partition Type):</strong><br />
            <code className="font-semibold text-teal-700 dark:text-teal-300">a</code> = A-only (legacy Android 8.0/9 devices)<br />
            <code className="font-semibold text-teal-700 dark:text-teal-300">b</code> = A/B (all Android 10+ and modern system-as-root devices)
          </div>
          <div className="glass-inset p-3.5 rounded-2xl">
            <strong className="text-slate-900 dark:text-white">2nd Letter (GApps Suite):</strong><br />
            <code className="font-semibold text-teal-700 dark:text-teal-300">v</code> = Vanilla (pure AOSP/LOS, no Google services)<br />
            <code className="font-semibold text-teal-700 dark:text-teal-300">g</code> = GApps bundled included
          </div>
          <div className="glass-inset p-3.5 rounded-2xl">
            <strong className="text-slate-900 dark:text-white">3rd Letter (Superuser / Root):</strong><br />
            <code className="font-semibold text-teal-700 dark:text-teal-300">N</code> = Non-SU (standard unrooted, passes basic Play Integrity)<br />
            <code className="font-semibold text-teal-700 dark:text-teal-300">S</code> = Superuser included (phh-su)
          </div>
        </div>
      </div>

      {/* Loading state */}
      {loading && (
        <div className="glass p-12 text-center text-xs text-slate-600 dark:text-[#a1a8b3] space-y-2">
          <div className="w-6 h-6 border-2 border-teal-600 dark:border-teal-300 border-t-transparent dark:border-t-transparent rounded-full motion-safe:animate-spin mx-auto" />
          <div>Querying community GSI release repositories...</div>
        </div>
      )}

      {/* Releases List */}
      {!loading && releases.length > 0 && (
        <div className="space-y-5">
          {releases.map((rel) => (
            <div
              key={rel.id}
              className="glass p-5 sm:p-6 space-y-4"
            >
              {/* Release Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-glass">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-base text-slate-900 dark:text-white">
                      {rel.name}
                    </span>
                    <span className="glass-chip font-mono text-xs bg-teal-500/12 border-teal-600/25 text-teal-800 dark:bg-teal-400/12 dark:border-teal-300/25 dark:text-teal-200">
                      {rel.lineage_version}
                    </span>
                  </div>
                  <div className="text-xs text-slate-600 dark:text-[#a1a8b3] mt-1">
                    Maintainer: <strong className="text-slate-800 dark:text-slate-200">{rel.maintainer}</strong> · {rel.android_version}
                  </div>
                </div>

                <a
                  href={rel.html_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="glass-btn self-start sm:self-auto px-3.5 py-1.5 text-xs text-teal-800 dark:text-teal-200"
                >
                  <span>GitHub Release Page</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>

              {/* Release Notes */}
              {rel.body && (
                <p className="glass-inset text-xs text-slate-700 dark:text-slate-300 leading-relaxed break-words [overflow-wrap:anywhere] p-3.5">
                  {rel.body}
                </p>
              )}

              {/* Assets list */}
              <div className="space-y-2.5">
                <div className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                  Downloadable System Image Assets ({rel.assets.length})
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {rel.assets.map((asset) => {
                    const sizeMb = (asset.size / (1024 * 1024)).toFixed(0);
                    return (
                      <div
                        key={asset.name}
                        className="glass-inset p-3.5 flex flex-col justify-between space-y-3"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="font-bold text-teal-700 dark:text-teal-300">
                              {asset.variant}
                            </span>
                            <span className="font-mono text-[10px] text-slate-600 dark:text-[#a1a8b3]">
                              {asset.architecture.toUpperCase()} · {sizeMb} MB
                            </span>
                          </div>

                          <div className="font-mono text-xs font-semibold text-slate-900 dark:text-white truncate" title={asset.name}>
                            {asset.name}
                          </div>
                        </div>

                        {/* Hash & Download Actions */}
                        <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-glass">
                          {asset.sha256 ? (
                            <button
                              onClick={() => handleCopy(asset.sha256!)}
                              className="text-[11px] font-medium text-slate-600 dark:text-[#a1a8b3] hover:text-slate-900 dark:hover:text-white flex items-center gap-1 cursor-pointer transition-colors"
                              title="Copy SHA-256 digest"
                            >
                              {copiedHash === asset.sha256 ? (
                                <>
                                  <Check className="w-3 h-3 text-emerald-700 dark:text-emerald-300" />
                                  <span>Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3 h-3" />
                                  <span>Copy Hash</span>
                                </>
                              )}
                            </button>
                          ) : (
                            <span className="text-[10px] text-slate-600 dark:text-[#a1a8b3]">Digest unlisted</span>
                          )}

                          <a
                            href={asset.browser_download_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="glass-btn-primary px-3.5 py-1.5 text-xs font-bold"
                          >
                            <DownloadCloud className="w-3.5 h-3.5" />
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
        <div className="glass py-14 px-6 text-center text-slate-600 dark:text-[#a1a8b3]">
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">No GSI releases matched the selected filters.</p>
          <button
            onClick={() => {
              setArchFilter('all');
              setVariantFilter('all');
            }}
            className="glass-btn px-4 py-1.5 text-xs mt-4 text-teal-800 dark:text-teal-200"
          >
            Reset Filters
          </button>
        </div>
      )}
    </div>
  );
};
