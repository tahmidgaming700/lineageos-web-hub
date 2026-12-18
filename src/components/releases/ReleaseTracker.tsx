import React, { useState, useEffect } from 'react';
import {
  Activity,
  Sparkles,
  ShieldCheck,
  ExternalLink,
  DownloadCloud,
  Calendar,
} from 'lucide-react';
import { fetchAddonReleases, fetchGsiReleases } from '../../lib/api';
import { AddonRelease, GsiRelease } from '../../types';
import { OsLogo } from '../brand/OsLogo';

export const ReleaseTracker: React.FC = () => {
  const [addons, setAddons] = useState<AddonRelease[]>([]);
  const [gsis, setGsis] = useState<GsiRelease[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let mounted = true;
    Promise.all([fetchAddonReleases(), fetchGsiReleases()])
      .then(([addonData, gsiData]) => {
        if (mounted) {
          setAddons(addonData);
          setGsis(gsiData);
          setLoading(false);
        }
      })
      .catch((err) => {
        console.warn('Release tracker fetch error:', err);
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
          <Activity className="w-6 h-6 text-teal-700 dark:text-teal-300" />
          <span>Android Firmware Release Tracker</span>
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-[#a1a8b3]">
          Track official releases, addon updates (GApps, Magisk), community GSIs, and Harmony Recovery toolchains.
        </p>
      </div>

      {loading && (
        <div className="glass p-12 text-center text-xs text-slate-600 dark:text-[#a1a8b3] space-y-2">
          <div className="w-6 h-6 border-2 border-teal-600 dark:border-teal-300 border-t-transparent dark:border-t-transparent rounded-full motion-safe:animate-spin mx-auto" />
          <div>Checking release feeds...</div>
        </div>
      )}

      {!loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {/* Addons Column */}
          <div className="space-y-4">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-teal-700 dark:text-teal-300" />
              <span>GApps, Magisk & Addon Releases</span>
            </h2>

            <div className="space-y-4">
              {addons.map((rel, idx) => (
                <div
                  key={idx}
                  className="glass p-5 sm:p-6 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="glass-chip text-[10px] font-bold font-mono px-2 py-0.5 bg-teal-500/12 border-teal-600/25 text-teal-800 dark:bg-teal-400/12 dark:border-teal-300/25 dark:text-teal-200">
                        {rel.category}
                      </span>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-2">
                        {rel.name}
                      </h3>
                      <div className="text-xs text-slate-600 dark:text-[#a1a8b3] mt-0.5">
                        Tag: <code className="font-mono">{rel.tag_name}</code>
                      </div>
                    </div>

                    <a
                      href={rel.html_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="glass-btn p-2 shrink-0 text-slate-700 dark:text-slate-200 hover:text-teal-700 dark:hover:text-teal-300"
                      title="View on GitHub"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>

                  {/* Assets */}
                  {rel.assets.length > 0 && (
                    <div className="space-y-1.5 pt-3 border-t border-glass text-xs">
                      {rel.assets.map((asset, aIdx) => (
                        <div
                          key={aIdx}
                          className="glass-inset flex items-center justify-between py-2 pl-3 pr-2.5 rounded-xl"
                        >
                          <span className="font-mono text-[11px] truncate pr-2 text-slate-700 dark:text-slate-300">
                            {asset.name}
                          </span>
                          <a
                            href={asset.download_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-teal-700 dark:text-teal-300 hover:underline shrink-0"
                          >
                            <DownloadCloud className="w-3.5 h-3.5" />
                            <span>Download</span>
                          </a>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* GSI Column */}
          <div className="space-y-4">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
              <OsLogo os="android" size={16} alt="" />
              <span>Community GSI Updates</span>
            </h2>

            <div className="space-y-4">
              {gsis.map((rel) => (
                <div
                  key={rel.id}
                  className="glass p-5 sm:p-6 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="glass-chip text-[10px] font-bold font-mono px-2 py-0.5 bg-sky-500/12 border-sky-600/25 text-sky-800 dark:bg-sky-400/12 dark:border-sky-300/25 dark:text-sky-200">
                        {rel.lineage_version}
                      </span>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-2">
                        {rel.name}
                      </h3>
                      <div className="text-xs text-slate-600 dark:text-[#a1a8b3] mt-0.5">
                        By <strong>{rel.maintainer}</strong> · {rel.android_version}
                      </div>
                    </div>

                    <a
                      href={rel.html_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="glass-btn p-2 shrink-0 text-slate-700 dark:text-slate-200 hover:text-sky-700 dark:hover:text-sky-300"
                      title="View release notes"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>

                  <div className="text-xs text-slate-600 dark:text-[#a1a8b3] pt-1">
                    Assets published: <strong>{rel.assets.length}</strong> system images
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
