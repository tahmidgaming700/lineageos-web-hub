/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AlertTriangle, ArrowDown, ArrowUpRight, Check, Github, HeartHandshake, MessageCircle, Search, Usb } from 'lucide-react';
import { type DevStatus, type StatusSource, type StepStatus, progressOf } from '../maintenance/devStatus';
import { ProgressSection, StatusChip } from './Progress';
import {
  APP_COUNT,
  APPS,
  APPS_RELEASE,
  EXPERIENCE_LATEST,
  EXPERIENCE_TARGETS,
  NEW_FEATURES,
  type LogoId,
  type NewFeature,
  PROJECT_REPO_URL,
  RELEASES_URL,
  ROMS,
  SPOTLIGHT,
  UPDATER,
  WEBSITE_REPO_URL,
  asset,
  formatDate,
  releaseTagUrl,
} from './content';
import { useNxTheme } from './theme';
import './next.css';

/**
 * Preview of the next DroidROM Web Hub, shown to every visitor while the site is in
 * development mode. A self-contained design (own tokens, type scale and components in
 * next.css, all scoped under .nx-root) that is deliberately unlike the current site.
 */

const LOGO_FILE: Record<LogoId, string> = {
  lineageos: 'lineageos.svg',
  pixelos: 'pixelos.svg',
  dotos: 'dotos.svg',
  experienceui: 'experienceui.svg',
  android: 'android.svg',
};

/** Inner padding per mark (fraction of the tile), so each unaltered logo keeps its contrast. */
const LOGO_PAD: Record<LogoId, number> = { lineageos: 0, pixelos: 0.14, dotos: 0.2, experienceui: 0.1, android: 0.14 };

const Logo: React.FC<{ id: LogoId; size?: number }> = ({ id, size = 48 }) => (
  <span
    className={`nx-logo nx-logo-${id}`}
    style={{ width: size, height: size, padding: Math.round(size * LOGO_PAD[id]) }}
    aria-hidden="true"
  >
    <img src={asset(`assets/logos/${LOGO_FILE[id]}`)} alt="" decoding="async" />
  </span>
);

const External: React.FC<{ href: string; className?: string; children: React.ReactNode }> = ({ href, className, children }) => (
  <a href={href} className={className} target="_blank" rel="noopener noreferrer">
    {children}
    <span className="nx-sr"> (opens in a new tab)</span>
  </a>
);

const SoonTag: React.FC<{ children?: React.ReactNode }> = ({ children = 'Coming soon' }) => <span className="nx-soon">{children}</span>;

/* ------------------------------------------------------------------ header */

const NAV = [
  { href: '#progress', label: 'Progress' },
  { href: '#roms', label: 'ROMs' },
  { href: '#devices', label: 'Devices' },
  { href: '#new', label: "What's new" },
  { href: '#updater', label: 'Updater' },
];

const Header: React.FC = () => (
  <header className="nx-header">
    <div className="nx-wrap nx-header-row">
      <a href="#top" className="nx-brand" aria-label="DroidROM Web Hub, back to top">
        <img src={asset('icon.svg')} alt="" width={32} height={32} />
        <span className="nx-brand-name">
          DroidROM<span>Web Hub</span>
        </span>
      </a>
      <nav className="nx-nav" aria-label="Sections">
        <ul>
          {NAV.map((n) => (
            <li key={n.href}>
              <a href={n.href}>{n.label}</a>
            </li>
          ))}
        </ul>
      </nav>
      <External href={PROJECT_REPO_URL} className="nx-btn nx-btn-ghost nx-header-gh">
        <Github size={16} aria-hidden="true" />
        <span className="nx-header-gh-label">GitHub</span>
      </External>
    </div>
  </header>
);

/* -------------------------------------------------------------------- hero */

const HeroPhone: React.FC<{ percent: number }> = ({ percent }) => {
  const r = 26;
  const c = 2 * Math.PI * r;
  return (
    <div className="nx-phone" aria-hidden="true">
      <div className="nx-phone-screen" style={{ backgroundImage: `url(${asset('assets/experience/wallpaper-glass.jpg')})` }}>
        <div className="nx-glass nx-phone-widget">
          <svg viewBox="0 0 64 64" className="nx-ring">
            <circle cx="32" cy="32" r={r} className="nx-ring-track" />
            <circle
              cx="32"
              cy="32"
              r={r}
              className="nx-ring-fill"
              strokeDasharray={c}
              strokeDashoffset={c * (1 - percent / 100)}
            />
          </svg>
          <div>
            <span className="nx-phone-widget-num">{percent}%</span>
            <span className="nx-phone-widget-label">Next version</span>
          </div>
        </div>
        <div className="nx-glass nx-phone-folder">
          <div className="nx-phone-grid">
            {APPS.slice(0, 8).map((a) => (
              <span key={a.name} className="nx-phone-app">
                <img src={a.icon} alt="" />
                <span>{a.name}</span>
              </span>
            ))}
          </div>
        </div>
        <div className="nx-glass nx-phone-note">
          <Logo id="experienceui" size={36} />
          <span>
            <span className="nx-phone-note-title">Experience UI {EXPERIENCE_LATEST.version}</span>
            <span className="nx-phone-note-meta">
              {EXPERIENCE_LATEST.android} · {formatDate(EXPERIENCE_LATEST.date)}
            </span>
          </span>
        </div>
        <div className="nx-glass nx-phone-dock">
          {(['lineageos', 'pixelos', 'experienceui', 'dotos'] as LogoId[]).map((id) => (
            <Logo key={id} id={id} size={40} />
          ))}
        </div>
      </div>
    </div>
  );
};

const Hero: React.FC<{ percent: number }> = ({ percent }) => (
  <section className="nx-hero" aria-labelledby="nx-hero-title">
    <div className="nx-wrap nx-hero-grid">
      <div className="nx-hero-copy">
        <p className="nx-badge">
          <span className="nx-badge-dot" aria-hidden="true" />
          Under development<span className="nx-badge-more"> · preview of the next version</span>
        </p>
        <h1 id="nx-hero-title" className="nx-display">
          DroidROM
          <span className="nx-display-accent">Web Hub</span>
        </h1>
        <p className="nx-hero-tagline">
          Every Android ROM worth flashing, in one place. LineageOS, PixelOS, dotOS, community GSIs and Experience UI, with
          the files, the facts and the tools to install them.
        </p>
        <div className="nx-actions">
          <a href="#progress" className="nx-btn nx-btn-primary">
            Follow the progress <ArrowDown size={16} aria-hidden="true" />
          </a>
          <External href={RELEASES_URL} className="nx-btn nx-btn-ghost">
            Experience UI releases <ArrowUpRight size={16} aria-hidden="true" />
          </External>
        </div>
        <dl className="nx-facts">
          <div>
            <dt>ROM families</dt>
            <dd>{ROMS.length}</dd>
          </div>
          <div>
            <dt>Experience apps</dt>
            <dd>{APP_COUNT}</dd>
          </div>
          <div>
            <dt>Latest Experience UI</dt>
            <dd>{EXPERIENCE_LATEST.version}</dd>
          </div>
          <div>
            <dt>Rebuilt so far</dt>
            <dd>{percent}%</dd>
          </div>
        </dl>
      </div>
      <HeroPhone percent={percent} />
    </div>
  </section>
);

/* --------------------------------------------------------------- catalogue */

const SectionHead: React.FC<{ num: string; kicker: string; title: string; id: string; children?: React.ReactNode }> = ({
  num,
  kicker,
  title,
  id,
  children,
}) => (
  <header className="nx-section-head">
    <p className="nx-kicker">
      <span className="nx-kicker-num">{num}</span> {kicker}
    </p>
    <h2 id={id} className="nx-h2">
      {title}
    </h2>
    {children && <p className="nx-lede">{children}</p>}
  </header>
);

const Catalogue: React.FC = () => (
  <section id="roms" className="nx-section" aria-labelledby="nx-roms-title">
    <div className="nx-wrap">
      <SectionHead num="02" kicker="Catalogue" title="Every ROM family, side by side." id="nx-roms-title">
        Official builds, archived releases and Experience UI, the ROM made alongside this site, with the same facts for
        each.
      </SectionHead>
      <ul className="nx-bento">
        {ROMS.map((rom) => (
          <li key={rom.id} className={`nx-card nx-rom${rom.featured ? ' nx-rom-featured' : ''}`}>
            <div className="nx-rom-top">
              <Logo id={rom.logo} size={rom.featured ? 64 : 48} />
              {!rom.link && <SoonTag>Returns at launch</SoonTag>}
            </div>
            <h3 className="nx-h3">{rom.name}</h3>
            <p className="nx-body">{rom.blurb}</p>
            <ul className="nx-tags" aria-label={`${rom.name} facts`}>
              {rom.facts.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
            {rom.link && (
              <External href={rom.link.href} className="nx-link">
                {rom.link.label} <ArrowUpRight size={15} aria-hidden="true" />
              </External>
            )}
          </li>
        ))}
      </ul>
    </div>
  </section>
);

/* ----------------------------------------------------------------- devices */

const Devices: React.FC = () => (
  <section id="devices" className="nx-section" aria-labelledby="nx-devices-title">
    <div className="nx-wrap">
      <SectionHead num="03" kicker="Devices" title="Where Experience UI runs today." id="nx-devices-title">
        Device pages for LineageOS, PixelOS and dotOS return when the site reopens. Experience UI builds are available on
        GitHub right now.
      </SectionHead>
      <div className="nx-devices">
        {SPOTLIGHT?.image && (
          <figure className="nx-card nx-spotlight">
            <div className="nx-spotlight-art">
              <img src={SPOTLIGHT.image} alt={`${SPOTLIGHT.name}`} loading="lazy" decoding="async" />
            </div>
            <figcaption>
              <span className="nx-kicker nx-kicker-plain">Device spotlight</span>
              <span className="nx-h3">{SPOTLIGHT.name}</span>
              <span className="nx-body">
                <code className="nx-code">{SPOTLIGHT.device}</code> · Experience UI {SPOTLIGHT.version} · {SPOTLIGHT.android}
              </span>
            </figcaption>
          </figure>
        )}
        <div className="nx-card nx-targets">
          <p id="nx-targets-title" className="nx-kicker nx-kicker-plain">
            Latest Experience UI build per device
          </p>
          <ul aria-labelledby="nx-targets-title">
          {EXPERIENCE_TARGETS.map((t) => (
            <li key={t.device} className="nx-target">
              <div className="nx-target-main">
                <span className="nx-target-name">{t.name}</span>
                <span className="nx-target-meta">
                  <code className="nx-code">{t.device}</code>
                  <span>{t.kind === 'GSI' ? 'System image' : t.oem}</span>
                  <span>{t.size}</span>
                </span>
              </div>
              <div className="nx-target-ver">
                <span className="nx-target-version">{t.version}</span>
                <span className="nx-target-android">
                  {t.android} · {formatDate(t.date)}
                </span>
              </div>
              <External href={releaseTagUrl(t.tag)} className="nx-icon-btn">
                <ArrowUpRight size={18} aria-hidden="true" />
                <span className="nx-sr">Experience UI {t.version} release for {t.name}</span>
              </External>
            </li>
          ))}
          </ul>
        </div>
      </div>
    </div>
  </section>
);

/* --------------------------------------------------------------- what's new */

const FEATURE_ICON: Record<NewFeature['icon'], React.ReactNode> = {
  usb: <Usb size={22} aria-hidden="true" />,
  assistant: <MessageCircle size={22} aria-hidden="true" />,
  search: <Search size={22} aria-hidden="true" />,
  support: <HeartHandshake size={22} aria-hidden="true" />,
};

const FEATURE_LABEL: Record<StepStatus, string> = {
  done: 'Ready for launch',
  active: 'In progress',
  pending: 'Planned',
  failed: 'Needs attention',
};

const WhatsNew: React.FC<{ status: DevStatus }> = ({ status }) => (
  <section id="new" className="nx-section" aria-labelledby="nx-new-title">
    <div className="nx-wrap">
      <SectionHead num="04" kicker="What's new" title="Built for the next version." id="nx-new-title">
        Each card follows its step in the build log above, so the status you see here is live.
      </SectionHead>
      <ul className="nx-features">
        {NEW_FEATURES.map((f) => {
          const step = status.steps.find((s) => s.id === f.stepId);
          return (
            <li key={f.stepId} className="nx-card nx-feature">
              <span className="nx-feature-icon">{FEATURE_ICON[f.icon]}</span>
              <h3 className="nx-h3">{f.title}</h3>
              <p className="nx-body">{f.body}</p>
              <div className="nx-feature-foot">
                {step ? <StatusChip status={step.status} label={FEATURE_LABEL[step.status]} /> : <SoonTag />}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  </section>
);

/* ----------------------------------------------------------------- updater */

const Updater: React.FC = () => (
  <section id="updater" className="nx-section" aria-labelledby="nx-updater-title">
    <div className="nx-wrap">
      <div className="nx-updater">
        <div className="nx-updater-copy">
          <p className="nx-kicker">
            <span className="nx-kicker-num">05</span> Experience Updater
          </p>
          <h2 id="nx-updater-title" className="nx-h2">
            On-phone updates, in early testing.
          </h2>
          {UPDATER && (
            <>
              {UPDATER.preRelease && (
                <p className="nx-prerelease">
                  <AlertTriangle size={15} aria-hidden="true" />
                  Pre-release · one phone only
                </p>
              )}
              <p className="nx-lede">
                Experience Updater {UPDATER.version} for the {UPDATER.device}. {UPDATER.android}, {UPDATER.size}, published{' '}
                {formatDate(UPDATER.date)}. Read these before installing:
              </p>
              <ul className="nx-checks">
                {UPDATER.points.map((p) => (
                  <li key={p.text} className={p.caution ? 'nx-check-caution' : 'nx-check-ok'}>
                    <span className="nx-check-icon">
                      {p.caution ? (
                        <AlertTriangle size={13} strokeWidth={2.4} aria-hidden="true" />
                      ) : (
                        <Check size={13} strokeWidth={3} aria-hidden="true" />
                      )}
                    </span>
                    {p.caution && <span className="nx-sr">Caution: </span>}
                    {p.text}
                  </li>
                ))}
              </ul>
              <div className="nx-actions">
                <External href={UPDATER.notesUrl} className="nx-btn nx-btn-light">
                  Read the release notes <ArrowUpRight size={16} aria-hidden="true" />
                </External>
              </div>
            </>
          )}
        </div>
        <div className="nx-updater-apps">
          <p className="nx-kicker nx-kicker-plain">The {APP_COUNT} Experience apps</p>
          <ul className="nx-apps">
            {APPS.map((a) => (
              <li key={a.name}>
                <img src={a.icon} alt="" decoding="async" />
                <span>{a.name}</span>
              </li>
            ))}
          </ul>
          {APPS_RELEASE && (
            <External href={releaseTagUrl(APPS_RELEASE.tag)} className="nx-link nx-link-light">
              All apps for Android 9+ on GitHub <ArrowUpRight size={15} aria-hidden="true" />
            </External>
          )}
        </div>
      </div>
    </div>
  </section>
);

/* ------------------------------------------------------------------ footer */

const Footer: React.FC = () => (
  <footer className="nx-footer">
    <div className="nx-wrap">
      <p className="nx-footer-mark" aria-hidden="true">
        DroidROM<span>Web Hub</span>
      </p>
      <div className="nx-footer-cols">
        <nav aria-label="Project links">
          <h2 className="nx-footer-h">Project</h2>
          <ul>
            <li>
              <External href={PROJECT_REPO_URL}>Experience UI on GitHub</External>
            </li>
            <li>
              <External href={RELEASES_URL}>All releases</External>
            </li>
            <li>
              <External href={WEBSITE_REPO_URL}>Website source</External>
            </li>
          </ul>
        </nav>
        <nav aria-label="Upstream projects">
          <h2 className="nx-footer-h">Upstream</h2>
          <ul>
            <li>
              <External href="https://download.lineageos.org">LineageOS</External>
            </li>
            <li>
              <External href="https://pixelos.net">PixelOS</External>
            </li>
            <li>
              <External href="https://github.com/DotOS">dotOS</External>
            </li>
          </ul>
        </nav>
        <div>
          <h2 className="nx-footer-h">About</h2>
          <p className="nx-footer-note">
            Independent; not affiliated with LineageOS, dotOS, PixelOS or Google. Logos belong to their projects. Device
            render from the LineageOS Wiki, CC BY-SA 3.0 (modified).
          </p>
        </div>
      </div>
      <p className="nx-footer-base">
        <span>© {new Date().getFullYear()} DroidROM Web Hub</span>
        <span>Preview of the next version · the full site reopens soon</span>
      </p>
    </div>
  </footer>
);

/* -------------------------------------------------------------------- page */

export const NextPreview: React.FC<{ status: DevStatus; source: StatusSource }> = ({ status, source }) => {
  const percent = progressOf(status.steps);
  const theme = useNxTheme();
  return (
    <div className="nx-root" id="top" data-theme={theme}>
      <a className="nx-skip" href="#nx-main">
        Skip to content
      </a>
      <Header />
      <main id="nx-main" tabIndex={-1}>
        <Hero percent={percent} />
        <ProgressSection status={status} source={source} />
        <Catalogue />
        <Devices />
        <WhatsNew status={status} />
        <Updater />
      </main>
      <Footer />
    </div>
  );
};
