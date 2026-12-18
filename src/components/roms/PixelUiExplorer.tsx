/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  DownloadCloud,
  Search,
  ExternalLink,
  ShieldCheck,
  Camera,
  Music,
  Cloud,
  FileCode,
  Copy,
  Check,
} from 'lucide-react';
import { PIXEL_UI_BUILDS, PIXEL_UI_HIGHLIGHT_FEATURES } from '../../data/pixeluiData';
import { OsLogo } from '../brand/OsLogo';
import { DevicePhoto } from '../devices/DevicePhoto';
import { PixelUiBuild } from '../../types';

interface PixelUiExplorerProps {
  onSelectDeviceForDownload?: (codename: string) => void;
  onNavigateToVerifier?: (expectedHash: string, filename: string) => void;
}

export const PixelUiExplorer: React.FC<PixelUiExplorerProps> = ({
  onSelectDeviceForDownload,
  onNavigateToVerifier,
}) => {
  const [search, setSearch] = useState('');
  const [selectedBuild, setSelectedBuild] = useState<PixelUiBuild>(PIXEL_UI_BUILDS[0]);
  const [copiedHash, setCopiedHash] = useState<string | null>(null);

  const filteredBuilds = PIXEL_UI_BUILDS.filter(
    (b) =>
      b.deviceName.toLowerCase().includes(search.toLowerCase()) ||
      b.device.toLowerCase().includes(search.toLowerCase()) ||
      b.oem.toLowerCase().includes(search.toLowerCase())
  );

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedHash(text);
    setTimeout(() => setCopiedHash(null), 2000);
  };

  // Material 3 Expressive styling helpers (visual only).
  const inlineCode =
    'font-mono px-1.5 py-0.5 rounded-shape-xs box-decoration-clone bg-surface-container-highest text-on-surface';
  const infoTag = 'm3-tag m3-tag-info';

  return (
    <div className="space-y-10 max-w-6xl mx-auto pb-24 text-on-surface">
      {/* Editorial Hero Header */}
      <div className="space-y-4">
        <div className={`${infoTag} gap-2 pl-1 pr-3 py-1 type-label-lg`}>
          <OsLogo os="pixelui" size={20} loading="eager" />
          <span>Pixel UI & PixelOS Ecosystem</span>
        </div>

        <h1 className="type-headline-lg-emph sm:type-display-md-emph text-balance">
          Pure Google Pixel software. On any hardware.
        </h1>

        <p className="type-body-lg text-on-surface-variant max-w-2xl">
          Experience Android the way Google intended: Pixel Launcher with At a Glance, full Material You monetization, unlimited Google Photos cloud backups, Now Playing ambient song identification, and Google Camera HDR+ pipeline.
        </p>
      </div>

      {/* Featured device render (LineageOS Wiki) */}
      <div className="m3-pane p-5 sm:p-8 flex flex-col md:flex-row items-center gap-6 md:gap-8">
        <div className="bg-surface-container-high rounded-shape-xl w-full md:w-1/3 max-w-[260px] aspect-square overflow-hidden relative shrink-0">
          <DevicePhoto
            codename={selectedBuild.device}
            name={selectedBuild.deviceName}
            className="w-full h-full pt-10"
            eager
            backdrop={false}
          />
          <div className="absolute top-3 left-3 px-2.5 py-0.5 rounded-shape-full bg-inverse-surface text-inverse-on-surface type-label-md font-mono">
            {selectedBuild.device}
          </div>
        </div>

        <div className="flex-1 space-y-4 w-full min-w-0">
          <div>
            <div className="type-label-lg text-info">
              Featured Pixel Release · {selectedBuild.oem}
            </div>
            <h2 className="type-headline-md-emph sm:type-headline-lg-emph text-on-surface mt-1">
              {selectedBuild.deviceName}
            </h2>
            <div className="flex flex-wrap items-center gap-2 mt-2 type-body-sm text-on-surface-variant">
              <span className="type-body-sm-emph text-on-surface">{selectedBuild.romName}</span>
              <span>·</span>
              <span>{selectedBuild.version}</span>
              <span>·</span>
              <span>{selectedBuild.fileSize}</span>
              <span>·</span>
              <span className={infoTag}>Official Build</span>
            </div>
          </div>

          {/* Highlights */}
          <div className="flex flex-wrap gap-2 pt-1">
            {selectedBuild.features.map((f, i) => (
              <span
                key={i}
                className="m3-tag whitespace-normal"
              >
                {f}
              </span>
            ))}
          </div>

          {/* Action Row */}
          <div className="m3-btn-group flex-wrap pt-2">
            <a
              href={selectedBuild.downloadUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="m3-btn-filled"
            >
              <DownloadCloud />
              <span>Download {selectedBuild.romName} ({selectedBuild.fileSize})</span>
            </a>

            {selectedBuild.recoveryUrl && (
              <a
                href={selectedBuild.recoveryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="m3-btn-tonal"
              >
                <DownloadCloud />
                <span>Pixel Recovery</span>
              </a>
            )}

            {selectedBuild.sha256 && onNavigateToVerifier && (
              <button
                onClick={() => onNavigateToVerifier(selectedBuild.sha256!, selectedBuild.filename)}
                className="m3-btn-outlined"
              >
                <ShieldCheck />
                <span>Verify SHA-256</span>
              </button>
            )}

            {selectedBuild.sha256 && (
              <button
                onClick={() => handleCopy(selectedBuild.sha256!)}
                className="m3-icon-btn-outlined"
                title="Copy SHA-256 Hash"
                aria-label="Copy SHA-256 Hash"
              >
                {copiedHash === selectedBuild.sha256 ? (
                  <Check className="text-success" />
                ) : (
                  <Copy />
                )}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Signature Pixel UI Features Grid */}
      <div className="space-y-4">
        <h2 className="type-headline-sm-emph text-on-surface">
          Exclusive Pixel Features Included
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {PIXEL_UI_HIGHLIGHT_FEATURES.map((item, idx) => (
            <div
              key={idx}
              className="m3-card-outlined p-5 sm:p-6 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="type-label-lg text-info">{item.category}</span>
                <span className="m3-tag">{item.tag}</span>
              </div>
              <h3 className="type-title-md-emph text-on-surface">{item.title}</h3>
              <p className="type-body-md text-on-surface-variant">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Verified Pixel Builds Table */}
      <div className="m3-pane p-4 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <h2 className="type-title-lg-emph text-on-surface">
              Official PixelOS & Pixel Experience Builds
            </h2>
            <p className="type-body-sm text-on-surface-variant">
              Regularly maintained Android 14 builds passing Google Play Integrity out of the box.
            </p>
          </div>

          <div className="relative w-full sm:w-64 shrink-0">
            <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter by device or OEM..."
              className="m3-field-search w-full min-h-10 py-2 pl-12 pr-4 type-body-md"
            />
          </div>
        </div>

        <div className="m3-card-outlined overflow-x-auto">
          <table className="w-full min-w-[40rem] text-left type-body-sm border-collapse">
            <thead>
              <tr className="border-b border-outline-variant type-label-lg text-on-surface-variant">
                <th className="py-3 px-4">Device</th>
                <th className="py-3 px-4">Codename</th>
                <th className="py-3 px-4">ROM Name</th>
                <th className="py-3 px-4">Version</th>
                <th className="py-3 px-4">Size</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {filteredBuilds.map((build) => {
                const isSelected = selectedBuild.id === build.id;
                return (
                  <tr
                    key={build.id}
                    onClick={() => setSelectedBuild(build)}
                    className={`cursor-pointer transition-colors duration-(--md-sys-motion-effects-fast-duration) ${
                      isSelected
                        ? 'bg-surface-container-highest [&>td:first-child]:shadow-[inset_4px_0_0_0_var(--md-sys-color-primary)]'
                        : 'hover:bg-on-surface/8'
                    }`}
                  >
                    <td className="py-3 px-4 type-title-sm-emph">
                      {build.deviceName}
                    </td>
                    <td className="py-3 px-4 font-mono text-primary">
                      {build.device}
                    </td>
                    <td className="py-3 px-4">
                      <span className="type-body-sm text-on-surface-variant">
                        {build.romName}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-on-surface-variant whitespace-nowrap">
                      {build.version}
                    </td>
                    <td className="py-3 px-4 font-mono text-on-surface-variant whitespace-nowrap">{build.fileSize}</td>
                    <td className="py-2 px-4 text-right">
                      <a
                        href={build.downloadUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="m3-btn-tonal m3-btn-xs"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <DownloadCloud />
                        <span>Download</span>
                      </a>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pixel Installation Guide */}
      <div className="m3-pane p-6 space-y-4">
        <h3 className="type-title-md-emph text-on-surface flex items-center gap-3">
          <span className="m3-icon-well m3-shape-sunny w-12 h-12 bg-info-container text-on-info-container">
            <FileCode className="w-5 h-5" />
          </span>
          <span>How to Flash PixelOS</span>
        </h3>
        <ol className="list-decimal list-inside type-body-md text-on-surface-variant space-y-2">
          <li>Flash recommended vendor firmware and PixelOS recovery via fastboot: <code className={inlineCode}>fastboot flash boot boot.img</code> and <code className={inlineCode}>fastboot flash vendor_boot vendor_boot.img</code> (if required).</li>
          <li>Boot into PixelOS Recovery and perform a factory reset / format data.</li>
          <li>Select "Apply update from ADB" and sideload: <code className={inlineCode}>adb sideload PixelOS_device-14.0.zip</code></li>
          <li>Reboot to system. Setup your Google account and enjoy native Pixel features on your device!</li>
        </ol>
      </div>
    </div>
  );
};
