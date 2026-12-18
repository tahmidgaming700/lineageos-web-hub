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
    <div className="space-y-6 max-w-7xl mx-auto pb-12 text-on-surface">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="type-headline-md-emph sm:type-headline-lg-emph text-on-surface flex items-center gap-3">
          <span className="m3-icon-well m3-icon-well-primary w-12 h-12 rounded-shape-lg" aria-hidden="true">
            <Activity className="w-6 h-6" />
          </span>
          <span>Android Firmware Release Tracker</span>
        </h1>
        <p className="type-body-md sm:type-body-lg text-on-surface-variant">
          Track official releases, addon updates (GApps, Magisk), community GSIs, and Harmony Recovery toolchains.
        </p>
      </div>

      {loading && (
        <div className="m3-pane p-12 flex flex-col items-center gap-4 text-center type-body-md text-on-surface-variant">
          <div className="m3-progress-wavy w-40" aria-hidden="true" />
          <div>Checking release feeds...</div>
        </div>
      )}

      {!loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {/* Addons Column */}
          <div className="space-y-4">
            <h2 className="type-title-lg-emph text-on-surface flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary" />
              <span>GApps, Magisk & Addon Releases</span>
            </h2>

            <div className="space-y-3">
              {addons.map((rel, idx) => (
                <div
                  key={idx}
                  className="m3-card-outlined p-4 sm:p-6 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="m3-tag m3-tag-primary">
                        {rel.category}
                      </span>
                      <h3 className="type-title-md-emph text-on-surface mt-2">
                        {rel.name}
                      </h3>
                      <div className="type-body-sm text-on-surface-variant mt-0.5">
                        Tag: <code className="font-mono">{rel.tag_name}</code>
                      </div>
                    </div>

                    <a
                      href={rel.html_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="m3-icon-btn-tonal shrink-0"
                      title="View on GitHub"
                      aria-label="View on GitHub"
                    >
                      <ExternalLink />
                    </a>
                  </div>

                  {/* Assets */}
                  {rel.assets.length > 0 && (
                    <div className="space-y-2 pt-3 border-t border-outline-variant">
                      {rel.assets.map((asset, aIdx) => (
                        <div
                          key={aIdx}
                          className="m3-tile rounded-shape-md flex items-center justify-between gap-2 py-1 pl-3 pr-1"
                        >
                          <span className="font-mono type-body-sm truncate text-on-surface-variant">
                            {asset.name}
                          </span>
                          <a
                            href={asset.download_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="m3-btn-text m3-btn-xs shrink-0"
                          >
                            <DownloadCloud />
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
            <h2 className="type-title-lg-emph text-on-surface flex items-center gap-2">
              <OsLogo os="android" size={20} alt="" />
              <span>Community GSI Updates</span>
            </h2>

            <div className="space-y-3">
              {gsis.map((rel) => (
                <div
                  key={rel.id}
                  className="m3-card-outlined p-4 sm:p-6 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      {rel.lineage_version && (
                        <span className="m3-tag mb-2">
                          {rel.lineage_version}
                        </span>
                      )}
                      <h3 className="type-title-md-emph text-on-surface">
                        {rel.name}
                      </h3>
                      <div className="type-body-sm text-on-surface-variant mt-0.5">
                        By <strong className="text-on-surface">{rel.maintainer}</strong> · {rel.android_version}
                      </div>
                    </div>

                    <a
                      href={rel.html_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="m3-icon-btn-tonal shrink-0"
                      title="View release notes"
                      aria-label="View release notes"
                    >
                      <ExternalLink />
                    </a>
                  </div>

                  <div className="type-body-sm text-on-surface-variant pt-1">
                    Assets published: <strong className="text-on-surface">{rel.assets.length}</strong> system images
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
