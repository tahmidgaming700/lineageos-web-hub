export interface LineageDevice {
  model: string;          // codename, e.g. "akita", "alioth", "bramble"
  oem: string;            // manufacturer, e.g. "Google", "Xiaomi"
  name: string;           // commercial name, e.g. "Pixel 8a", "POCO F3"
  lineage_recovery?: boolean;
  cpu?: string;
  soc?: string;
  architecture?: 'arm64' | 'arm' | 'x86_64' | 'x86';
  ram?: string;
  battery?: string;
  release_year?: number;
  screen?: string;
  wiki_url?: string;
  supportedRoms?: ('lineageos' | 'dotos' | 'pixelui' | 'experienceui')[];
}

export interface LineageFile {
  filename: string;
  size?: number;
  sha256?: string;
  sha1?: string;
  md5?: string;
  url?: string;
  os_patch_level?: string;
  os_sdk_level?: number;
  type?: string;
  date?: string;
  datetime?: number;
}

export interface LineageBuild {
  date: string;
  datetime: number;
  type?: string;
  version?: string;
  files: LineageFile[];
}

export interface ArchiveBuildSummary {
  id: number;
  filename: string;
  device: string;
}

export interface ArchiveBuildDetail {
  id: number;
  filename: string;
  device?: string;
  filesize?: number;
  md5?: string;
  sha1?: string;
  sha256?: string;
  sha512?: string;
  url?: string;
  path?: string;
  date?: string;
}

export interface GsiAsset {
  name: string;
  size: number;
  browser_download_url: string;
  architecture: 'arm64' | 'arm' | 'x86_64' | 'x86' | 'all';
  variant: string;       // e.g. "bgN", "bvN", "bvS", "vndklite"
  file_type: 'raw_img' | 'xz' | 'gz' | 'zip';
  sha256?: string;
}

export interface GsiRelease {
  id: number | string;
  tag_name: string;
  name: string;
  maintainer: string;
  repository: string;
  html_url: string;
  published_at: string;
  body: string;
  android_version: string;
  lineage_version: string;
  assets: GsiAsset[];
}

export interface AddonRelease {
  name: string;
  tag_name: string;
  published_at: string;
  html_url: string;
  category: 'GApps' | 'Magisk' | 'Recovery';
  assets: {
    name: string;
    size: number;
    download_url: string;
  }[];
}

export type CustomRomId = 'lineageos' | 'dotos' | 'pixelui' | 'experienceui';

/** An Experience UI release: a Treble GSI, a device build, or the standalone app bundle. */
export interface ExperienceUiBuild {
  id: string;
  kind: 'GSI' | 'Device' | 'Apps';
  device: string;          // codename or GSI variant, e.g. "arm64_bgS", "chagalllte"
  deviceName: string;
  oem: string;
  version: string;
  androidVersion: string;
  releaseDate: string;
  /** GitHub release tag in tahmidgaming700/Experience-Ui-Apps; assets are fetched live. */
  tag: string;
  /** Regex (string) selecting the primary download asset within the release. */
  primaryAsset: string;
  filename: string;
  fileSize: string;
  downloadUrl: string;
  recoveryUrl?: string;
  sha256?: string;
  features: string[];
  maintainer?: string;
  changelog?: string[];
}

export interface DotOsBuild {
  id: string;
  device: string;
  deviceName: string;
  oem: string;
  version: string;
  androidVersion: string;
  releaseDate: string;
  filename: string;
  fileSize: string;
  downloadUrl: string;
  packageType: 'GApps' | 'Vanilla';
  sha256?: string;
  features: string[];
  maintainer?: string;
  changelog?: string[];
}

export interface PixelUiBuild {
  id: string;
  device: string;
  deviceName: string;
  oem: string;
  romName: 'PixelOS' | 'Pixel Experience' | 'Pixel UI GSI';
  version: string;
  androidVersion: string;
  releaseDate: string;
  filename: string;
  fileSize: string;
  downloadUrl: string;
  recoveryUrl?: string;
  sha256?: string;
  features: string[];
  maintainer?: string;
  changelog?: string[];
}

export interface HarmonyRecoveryConfig {
  manifestUrl: string;
  branch: string;
  codename: string;
  lunchTarget: string;
  buildTarget: string;
}

export type AppSection = 
  | 'dashboard'
  | 'devices'
  | 'downloads'
  | 'dotos'
  | 'pixelui'
  | 'experienceui'
  | 'apps'
  | 'desktopos'
  | 'altura'
  | 'archive'
  | 'gsi'
  | 'compatibility'
  | 'recovery'
  | 'toolbox'
  | 'guides'
  | 'releases'
  | 'bookmarks'
  | 'support';

export interface UserPreferences {
  theme: 'light' | 'dark' | 'system';
  savedDevices: string[]; // codenames
  bookmarkedBuilds: {
    codename: string;
    filename: string;
    version: string;
    date: string;
    url: string;
    romType?: CustomRomId;
  }[];
  personalNotes: Record<string, string>; // codename -> note
}
