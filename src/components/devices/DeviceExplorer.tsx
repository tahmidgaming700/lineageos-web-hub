/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  Search,
  Smartphone,
  ExternalLink,
  DownloadCloud,
  Cpu,
  Bookmark,
  BookmarkCheck,
  Check,
  Filter,
} from 'lucide-react';
import { LineageDevice, CustomRomId } from '../../types';
import { fetchDevices } from '../../lib/api';
import { DevicePhoto } from './DevicePhoto';
import { OsLogo } from '../brand/OsLogo';

interface DeviceExplorerProps {
  onSelectDeviceForDownload: (codename: string) => void;
  onSelectDeviceForCompatibility: (device: LineageDevice) => void;
  savedDevices: string[];
  onToggleSaveDevice: (codename: string) => void;
}

export const DeviceExplorer: React.FC<DeviceExplorerProps> = ({
  onSelectDeviceForDownload,
  onSelectDeviceForCompatibility,
  savedDevices,
  onToggleSaveDevice,
}) => {
  const [devices, setDevices] = useState<LineageDevice[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedOem, setSelectedOem] = useState('all');
  const [selectedArch, setSelectedArch] = useState('all');
  const [selectedRom, setSelectedRom] = useState<'all' | CustomRomId>('all');

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        const data = await fetchDevices();
        if (mounted) {
          setDevices(data);
        }
      } catch (err) {
        console.warn('Failed loading devices:', err);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, []);

  // Compute unique OEMs for filtering
  const oemList = ['all', ...Array.from(new Set(devices.map((d) => d.oem))).sort()];

  const filtered = devices.filter((d) => {
    const matchesSearch =
      d.name.toLowerCase().includes(search.toLowerCase()) ||
      d.model.toLowerCase().includes(search.toLowerCase()) ||
      d.oem.toLowerCase().includes(search.toLowerCase()) ||
      (d.soc && d.soc.toLowerCase().includes(search.toLowerCase()));

    const matchesOem = selectedOem === 'all' || d.oem.toLowerCase() === selectedOem.toLowerCase();
    const matchesArch = selectedArch === 'all' || (d.architecture || 'arm64') === selectedArch;
    const matchesRom =
      selectedRom === 'all' ||
      (d.supportedRoms ? d.supportedRoms.includes(selectedRom) : selectedRom === 'lineageos');

    return matchesSearch && matchesOem && matchesArch && matchesRom;
  });

  // ROM filter chips: M3 filter chips (selected = secondary container via aria-pressed).
  // Each ROM chip leads with its OS logo, so the brand still reads without tinting the chip.
  const romChips: { id: 'all' | CustomRomId; label: string }[] = [
    { id: 'all', label: 'All ROMs' },
    { id: 'lineageos', label: 'LineageOS' },
    { id: 'dotos', label: 'dotOS Verified' },
    { id: 'pixelui', label: 'Pixel UI Verified' },
    { id: 'experienceui', label: 'Experience UI' },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12 text-on-surface">
      {/* Header & Subtitle */}
      <div className="space-y-2">
        <h1 className="type-headline-md-emph sm:type-headline-lg-emph flex items-center gap-3">
          <span className="m3-icon-well m3-icon-well-primary w-12 h-12 rounded-shape-lg" aria-hidden="true">
            <Smartphone className="w-6 h-6" />
          </span>
          <span>Device Explorer</span>
        </h1>
        <p className="type-body-md sm:type-body-lg text-on-surface-variant">
          Search over {devices.length || 640} verified Android devices with device renders from the LineageOS Wiki, hardware specifications, and multi-ROM support.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="m3-pane p-4 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by device name, codename (e.g. akita, alioth), or processor..."
              className="m3-field-search w-full pl-12 pr-4 type-body-md sm:type-body-lg"
            />
          </div>

          <div className="flex items-center gap-2 [&_option]:bg-surface-container-high [&_option]:text-on-surface">
            <select
              value={selectedArch}
              onChange={(e) => setSelectedArch(e.target.value)}
              className="m3-field-search w-full sm:w-auto pl-5 pr-4 type-body-md cursor-pointer"
            >
              <option value="all">All Architectures</option>
              <option value="arm64">ARM64 (64-bit)</option>
              <option value="arm">ARM (32-bit)</option>
              <option value="x86_64">x86_64</option>
            </select>
          </div>
        </div>

        {/* ROM Type Filter Chips */}
        <div className="pt-3 border-t border-outline-variant">
        <div className="flex items-center gap-2 overflow-x-auto sm:overflow-visible sm:flex-wrap py-1 -mx-4 px-4 max-sm:pr-10 max-sm:scroll-fade-x sm:mx-0 sm:px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <span className="type-label-lg text-on-surface-variant shrink-0 mr-1">
            ROM Support:
          </span>
          {romChips.map((chip) => {
            const selected = selectedRom === chip.id;
            return (
              <button
                key={chip.id}
                type="button"
                onClick={() => setSelectedRom(chip.id)}
                aria-pressed={selected}
                className="m3-chip-filter shrink-0"
              >
                {chip.id === 'all' ? (
                  selected && <Check aria-hidden="true" />
                ) : (
                  <OsLogo os={chip.id} size={18} loading="eager" />
                )}
                <span>{chip.label}</span>
              </button>
            );
          })}
        </div>
        </div>

        {/* OEM Filter Chips */}
        <div className="flex items-center gap-2 overflow-x-auto sm:overflow-visible sm:flex-wrap py-1 -mx-4 px-4 max-sm:pr-10 max-sm:scroll-fade-x sm:mx-0 sm:px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {oemList.slice(0, 15).map((oem) => {
            const selected = selectedOem.toLowerCase() === oem.toLowerCase();
            return (
              <button
                key={oem}
                type="button"
                onClick={() => setSelectedOem(oem)}
                aria-pressed={selected}
                className="m3-chip-filter shrink-0 capitalize"
              >
                {selected && <Check aria-hidden="true" />}
                {oem === 'all' ? 'All OEMs' : oem}
              </button>
            );
          })}
        </div>
      </div>

      {/* Results Count & Status */}
      <div className="flex items-center justify-between min-h-8 type-body-md text-on-surface-variant px-1">
        <div>
          Showing <span className="type-body-md-emph text-on-surface">{filtered.length}</span> devices
        </div>
        {(search || selectedRom !== 'all' || selectedOem !== 'all') && (
          <button
            onClick={() => {
              setSearch('');
              setSelectedOem('all');
              setSelectedRom('all');
            }}
            className="m3-btn-text m3-btn-xs"
          >
            Clear filters
          </button>
        )}
      </div>

      {/* Loading Skeleton */}
      {loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4" aria-hidden="true">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="h-48 rounded-shape-lg bg-surface-container motion-safe:animate-pulse"
            />
          ))}
        </div>
      )}

      {/* Device Cards Grid with LineageOS Wiki device renders: dense grid, so outlined cards. */}
      {!loading && filtered.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {filtered.map((device) => {
            const isSaved = savedDevices.includes(device.model);

            return (
              <div
                key={device.model}
                className="m3-card-outlined p-4 flex flex-col justify-between gap-4 group"
              >
                <div>
                  {/* Top row with device render thumbnail & bookmark */}
                  <div className="flex items-start gap-4">
                    <DevicePhoto
                      codename={device.model}
                      name={device.name}
                      width={64}
                      height={64}
                      className="w-16 h-16 rounded-shape-lg shrink-0 transition-[border-radius] duration-(--md-sys-motion-spatial-default-duration) ease-spatial group-hover:rounded-shape-xl"
                    />

                    <div className="flex-1 min-w-0">
                      <div className="type-label-md text-on-surface-variant">
                        {device.oem}
                      </div>
                      <h3 className="type-title-md-emph text-on-surface mt-0.5 truncate">
                        {device.name}
                      </h3>
                      <div className="flex items-center gap-1.5 mt-1 font-mono type-body-sm text-on-surface-variant">
                        <span className="font-bold text-primary">{device.model}</span>
                        <span aria-hidden="true">·</span>
                        <span>{device.architecture ? device.architecture.toUpperCase() : 'ARM64'}</span>
                      </div>
                    </div>

                    <button
                      onClick={() => onToggleSaveDevice(device.model)}
                      className={`m3-icon-btn shrink-0 -mr-2 -mt-2 ${isSaved ? 'text-primary' : ''}`}
                      title={isSaved ? 'Remove from saved' : 'Save device'}
                      aria-label={isSaved ? 'Remove from saved' : 'Save device'}
                    >
                      {isSaved ? (
                        <BookmarkCheck className="fill-primary/20" />
                      ) : (
                        <Bookmark />
                      )}
                    </button>
                  </div>

                  {/* Multi-ROM Support Badges */}
                  <div className="mt-3 flex items-center gap-1.5 flex-wrap">
                    <span className="m3-tag m3-tag-primary pl-1">
                      <OsLogo os="lineageos" size={16} alt="" />
                      LineageOS
                    </span>
                    {device.supportedRoms?.includes('dotos') && (
                      <span className="m3-tag m3-tag-rose pl-1">
                        <OsLogo os="dotos" size={16} alt="" />
                        dotOS
                      </span>
                    )}
                    {device.supportedRoms?.includes('pixelui') && (
                      <span className="m3-tag m3-tag-info pl-1">
                        <OsLogo os="pixelui" size={16} alt="" />
                        Pixel UI
                      </span>
                    )}
                    {device.supportedRoms?.includes('experienceui') && (
                      <span className="m3-tag m3-tag-tertiary pl-1">
                        <OsLogo os="experienceui" size={16} alt="" />
                        Experience UI
                      </span>
                    )}
                  </div>

                  {/* Hardware specs preview */}
                  {(device.cpu || device.ram || device.screen) && (
                    <div className="mt-3 type-body-sm text-on-surface-variant space-y-1 border-t border-outline-variant pt-3">
                      {device.cpu && (
                        <div className="truncate">
                          <span className="type-body-sm-emph text-on-surface">SoC:</span> {device.cpu}
                        </div>
                      )}
                      {device.screen && (
                        <div className="truncate">
                          <span className="type-body-sm-emph text-on-surface">Display:</span> {device.screen}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Card Actions */}
                <div className="pt-3 border-t border-outline-variant flex items-center justify-between gap-2">
                  <button
                    onClick={() => onSelectDeviceForDownload(device.model)}
                    className="m3-btn-tonal flex-1"
                  >
                    <DownloadCloud />
                    <span>Get Builds</span>
                  </button>

                  <button
                    onClick={() => onSelectDeviceForCompatibility(device)}
                    className="m3-icon-btn-tonal"
                    title="Check GSI compatibility for this device"
                    aria-label="Check GSI compatibility for this device"
                  >
                    <Cpu />
                  </button>

                  {device.wiki_url && (
                    <a
                      href={device.wiki_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="m3-icon-btn-outlined"
                      title="View Official LineageOS Wiki documentation"
                      aria-label="View Official LineageOS Wiki documentation"
                    >
                      <ExternalLink />
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {!loading && filtered.length === 0 && (
        <div className="m3-pane py-12 px-6 flex flex-col items-center gap-4 text-center">
          <div className="m3-shape-cookie w-20 h-20 bg-secondary-container text-on-secondary-container flex items-center justify-center" aria-hidden="true">
            <Search className="w-8 h-8" />
          </div>
          <div>
            <p className="type-title-md-emph text-on-surface">No devices matched your query.</p>
            <p className="type-body-md mt-1 text-on-surface-variant">Try searching with a broader term or different ROM / OEM filter.</p>
          </div>
        </div>
      )}
    </div>
  );
};
