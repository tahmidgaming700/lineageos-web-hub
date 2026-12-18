import React, { useState, useEffect } from 'react';
import {
  Archive,
  Search,
  AlertTriangle,
  DownloadCloud,
  ShieldAlert,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  ExternalLink,
} from 'lucide-react';
import { ArchiveBuildSummary, ArchiveBuildDetail } from '../../types';
import { fetchArchives, fetchArchiveDetail } from '../../lib/api';

interface HistoricalArchiveExplorerProps {
  initialDevice?: string;
  onNavigateToVerifier: (hash: string, filename: string) => void;
}

export const HistoricalArchiveExplorer: React.FC<HistoricalArchiveExplorerProps> = ({
  initialDevice = '',
  onNavigateToVerifier,
}) => {
  const [deviceSearch, setDeviceSearch] = useState<string>(initialDevice);
  const [summaries, setSummaries] = useState<ArchiveBuildSummary[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedBuild, setSelectedBuild] = useState<ArchiveBuildDetail | null>(null);
  const [loadingDetail, setLoadingDetail] = useState<boolean>(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const loadSummaries = (device?: string) => {
    setLoading(true);
    setError(null);
    fetchArchives(device || undefined)
      .then((data) => {
        setSummaries(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message || 'Failed loading archive records');
        setLoading(false);
      });
  };

  useEffect(() => {
    loadSummaries(initialDevice);
  }, [initialDevice]);

  const handleSelectBuild = async (summary: ArchiveBuildSummary) => {
    if (selectedBuild?.id === summary.id) {
      setSelectedBuild(null);
      return;
    }
    setLoadingDetail(true);
    try {
      const detail = await fetchArchiveDetail(summary.id);
      setSelectedBuild(detail);
    } catch (err) {
      console.warn('Failed to load archive build detail:', err);
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };


  // Hash well nested inside an expanded row (visual only).
  const hashWell = 'p-3 rounded-shape-md bg-surface-container-low space-y-2';
  const sectionLabel = 'type-title-sm-emph text-on-surface-variant';

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12 text-on-surface">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="type-headline-md-emph sm:type-headline-lg-emph text-on-surface flex items-center gap-3">
          <span className="m3-icon-well m3-icon-well-primary w-12 h-12 rounded-shape-lg" aria-hidden="true">
            <Archive className="w-6 h-6" />
          </span>
          <span>Historical Archive Explorer</span>
        </h1>
        <p className="type-body-md sm:type-body-lg text-on-surface-variant">
          Independent mirror of archived and legacy LineageOS releases powered by TimSchumi Archive API.
        </p>
      </div>

      {/* Security Warning Notice */}
      <div className="rounded-shape-xl bg-error-container text-on-error-container p-4 sm:p-6 flex items-start gap-4">
        <AlertTriangle className="w-6 h-6 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <div className="type-title-sm-emph">Outdated Software & Vulnerability Notice</div>
          <p className="type-body-md">
            Historical archive builds are <strong>discontinued, unsupported, and not actively maintained</strong>. They lack current Android security patches and may contain known vulnerabilities. These builds are preserved strictly for device longevity, legacy testing, and recovery purposes. Never flash historical builds expecting modern security guarantees.
          </p>
        </div>
      </div>

      {/* Search Input */}
      <div className="m3-pane p-3 sm:p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none" />
          <input
            type="text"
            value={deviceSearch}
            onChange={(e) => setDeviceSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && loadSummaries(deviceSearch.trim())}
            placeholder="Search archive by codename (e.g. bramble, mido, bacon, lancelot)..."
            className="m3-field-search w-full pl-12 pr-24 type-body-md sm:type-body-lg"
          />
          <button
            onClick={() => loadSummaries(deviceSearch.trim())}
            className="m3-btn-filled m3-btn-xs absolute right-2 top-1/2 -translate-y-1/2"
          >
            Filter
          </button>
        </div>

        <button
          onClick={() => {
            setDeviceSearch('');
            loadSummaries('');
          }}
          className="m3-btn-tonal sm:h-12"
        >
          Recent 100 Builds
        </button>
      </div>

      {/* Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1 type-body-md text-on-surface-variant">
        <div>
          Found <span className="type-body-md-emph text-on-surface">{summaries.length}</span> archive entries
          {deviceSearch && ` for "${deviceSearch}"`}
        </div>
        <a
          href="https://lineage-archive.timschumi.net"
          target="_blank"
          rel="noopener noreferrer"
          className="m3-btn-text m3-btn-xs"
        >
          <span>Upstream Archive Source</span>
          <ExternalLink />
        </a>
      </div>

      {/* Loading state */}
      {loading && (
        <div className="m3-pane p-12 flex flex-col items-center gap-4 text-center type-body-md text-on-surface-variant">
          <div className="m3-progress-wavy w-40" aria-hidden="true" />
          <div>Querying TimSchumi archive mirror...</div>
        </div>
      )}

      {/* Summaries List: one pane, rows are tiles that open into a detail view */}
      {!loading && summaries.length > 0 && (
        <div className="m3-pane p-2 sm:p-3 space-y-2">
          {summaries.map((summary) => {
            const isExpanded = selectedBuild?.id === summary.id;
            return (
              <div
                key={summary.id}
                className={`overflow-hidden transition-[border-radius,background-color] duration-(--md-sys-motion-spatial-default-duration) ease-spatial ${
                  isExpanded
                    ? 'bg-surface-container-highest rounded-shape-xl'
                    : 'bg-surface-container-high rounded-shape-lg'
                }`}
              >
                <div
                  role="button"
                  tabIndex={0}
                  aria-expanded={isExpanded}
                  onClick={() => handleSelectBuild(summary)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleSelectBuild(summary);
                    }
                  }}
                  className="m3-state p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="m3-tag m3-tag-secondary font-mono font-bold">
                        {summary.device}
                      </span>
                      <span className="type-body-sm text-on-surface-variant">ID #{summary.id}</span>
                    </div>
                    <div className="font-mono type-body-md-emph text-on-surface truncate mt-2">
                      {summary.filename}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 type-label-lg text-primary">
                    <span>
                      {isExpanded ? 'Hide Details' : 'View Checksums'}
                    </span>
                    {isExpanded ? (
                      <ChevronUp className="w-5 h-5" />
                    ) : (
                      <ChevronDown className="w-5 h-5" />
                    )}
                  </div>
                </div>

                {/* Expanded Detail View */}
                {isExpanded && selectedBuild && (
                  <div className="p-4 sm:p-6 border-t border-outline-variant space-y-4 motion-safe:animate-m3-fade-in">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Checksums box */}
                      <div className="space-y-2">
                        <div className={sectionLabel}>
                          Cryptographic hashes
                        </div>

                        {selectedBuild.sha256 && (
                          <div className={hashWell}>
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="m3-tag m3-tag-primary">
                                SHA-256
                              </span>
                              <div className="m3-btn-group">
                                <button
                                  onClick={() => handleCopy(selectedBuild.sha256!, 'sha256')}
                                  className="m3-btn-text m3-btn-xs"
                                >
                                  {copiedKey === 'sha256' ? (
                                    <Check className="text-success" />
                                  ) : (
                                    <Copy />
                                  )}
                                  <span>Copy</span>
                                </button>
                                <button
                                  onClick={() =>
                                    onNavigateToVerifier(selectedBuild.sha256!, selectedBuild.filename)
                                  }
                                  className="m3-btn-tonal m3-btn-xs"
                                >
                                  Verify in Toolbox
                                </button>
                              </div>
                            </div>
                            <code className="block font-mono type-body-sm text-on-surface break-all select-all">
                              {selectedBuild.sha256}
                            </code>
                          </div>
                        )}

                        {selectedBuild.md5 && (
                          <div className={hashWell}>
                            <div className="flex items-center justify-between gap-2">
                              <span className="m3-tag">MD5</span>
                              <button
                                onClick={() => handleCopy(selectedBuild.md5!, 'md5')}
                                className="m3-btn-text m3-btn-xs"
                              >
                                {copiedKey === 'md5' ? (
                                  <Check className="text-success" />
                                ) : (
                                  <Copy />
                                )}
                                <span>Copy</span>
                              </button>
                            </div>
                            <code className="block font-mono type-body-sm text-on-surface-variant break-all select-all">
                              {selectedBuild.md5}
                            </code>
                          </div>
                        )}
                      </div>

                      {/* Package Info & Download */}
                      <div className="space-y-3 flex flex-col justify-between">
                        <div className="space-y-2 type-body-md text-on-surface-variant">
                          <div className={sectionLabel}>
                            Archive package metadata
                          </div>
                          <div>
                            Size:{' '}
                            <span className="type-body-md-emph text-on-surface">
                              {selectedBuild.filesize
                                ? (selectedBuild.filesize / (1024 * 1024 * 1024)).toFixed(2) + ' GB'
                                : 'Unknown'}
                            </span>
                          </div>
                          <div>
                            Device Codename: <span className="font-mono text-on-surface">{summary.device}</span>
                          </div>
                        </div>

                        {selectedBuild.url && (
                          <a
                            href={selectedBuild.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="m3-btn-filled m3-btn-md w-full"
                          >
                            <DownloadCloud />
                            <span>Download from Archive Mirror</span>
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {!loading && summaries.length === 0 && (
        <div className="m3-pane py-12 px-6 flex flex-col items-center gap-4 text-center">
          <div className="m3-shape-cookie w-20 h-20 bg-secondary-container text-on-secondary-container flex items-center justify-center" aria-hidden="true">
            <Archive className="w-8 h-8" />
          </div>
          <div>
            <p className="type-title-md-emph text-on-surface">
              {deviceSearch.trim() ? `No archive builds found for "${deviceSearch.trim()}".` : 'No archive builds found.'}
            </p>
            <p className="type-body-md mt-1 text-on-surface-variant">
              Confirm the exact device codename, or click "Recent 100 Builds" to browse.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
