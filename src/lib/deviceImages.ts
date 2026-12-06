/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Device pictures.
 *
 * Every picture is the device render published on the LineageOS Wiki
 * (https://wiki.lineageos.org/images/devices/<image>.png, source repository
 * https://github.com/LineageOS/lineage_wiki, folder images/devices). The wiki
 * footer reads "Licensed under CC BY-SA 3.0" (© The LineageOS Project); the
 * credits page carries the attribution.
 *
 * - Codenames in BUNDLED_DEVICE_PHOTOS ship as optimised WebP copies in
 *   public/assets/devices/<codename>.webp (trimmed, max 480 px tall).
 * - Any other codename is loaded from the wiki at runtime.
 * - Codenames the wiki has no render for return null, and the UI shows a
 *   plainly generic silhouette instead (see components/devices/DevicePhoto).
 * We never substitute a picture of a different device.
 */

/** Codenames with a bundled WebP copy of their wiki render. */
const BUNDLED_DEVICE_PHOTOS = new Set<string>([
  'I003D', 'I006D', 'Pong', 'Spacewar', 'a52q', 'a52sxq', 'a72q', 'akari',
  'akita', 'alioth', 'aston', 'bacon', 'barbet', 'beryllium', 'beyond0lte', 'beyond1lte',
  'beyond2lte', 'bluejay', 'bramble', 'chagalllte', 'cheeseburger', 'cheetah', 'coral', 'd1',
  'd2s', 'davinci', 'dipper', 'dubai', 'dumpling', 'enchilada', 'faye', 'flame',
  'guacamole', 'husky', 'instantnoodle', 'instantnoodlep', 'kebab', 'kiev', 'lemonade', 'lemonadep',
  'lynx', 'marble', 'mido', 'mondrian', 'oriole', 'panther', 'pdx203', 'pdx206',
  'raven', 'redfin', 'rhode', 'rtwo', 'salami', 'shiba', 'star2lte', 'starlte',
  'sunfish', 'surya', 'sweet', 'vayu',
]);

/**
 * Codenames whose wiki page uses a render under a different file name
 * (taken from the "image:" field of lineage_wiki/_data/devices/*.yml),
 * e.g. coral and flame share floral.png. Three entries map codenames used in
 * this site's fallback list to the LineageOS codename of the same phone:
 * I006D -> sake (ZenFone 8; sake.yml lists model I006D), I003D -> obiwan
 * (ROG Phone 3, ASUS model I003D) and faye -> fajita (OnePlus 6T).
 */
const WIKI_IMAGE_ALIASES: Record<string, string> = {
  ahannah: 'hannah', baracus_tab: 'baracus', bardockpro: 'bardock', bonito: 'b4s4', castor_windy: 'castor',
  caymanlm: 'velvet', caymanslm: 'velvet', che10: 'cherry', coral: 'floral', d1x: 'd1', d2att: 'i9300',
  d2spr: 'i9300', d2tmo: 'i9300', d2vzw: 'i9300', d2x: 'd2s', d800: 'g2', d801: 'g2', d802: 'g2', d803: 'g2',
  d850: 'g3', d851: 'g3', d852: 'g3', d855: 'g3', deb: 'flo', debx: 'flo', espressowifi: 'espresso3g',
  f400: 'g3', faye: 'fajita', flame: 'floral', flashlmdd: 'flashlm', flounder_lte: 'flounder', flox: 'flo',
  foster_tab: 'foster', g710n: 'judyln', g710ulm: 'judyln', gale: 'gale_variant1', gta4xlswifi: 'gta4xl',
  gta4xlwifi: 'gta4xl', gts210ltexx: 'gts210', gts210vewifi: 'gts210', gts210wifi: 'gts210',
  gts28vewifi: 'gts210', gts4lvwifi: 'gts4lv', gts7lwifi: 'gts7l', gts7xl: 'gts7l', gts7xlwifi: 'gts7l',
  h815: 'h811', h830: 'g5', h850: 'g5', h870: 'g6', h870d: 'g6', h872: 'g6', h873: 'g6', h910: 'v20',
  h918: 'v20', h932: 'v30', h990: 'v20', himawl: 'himaul', hltechn: 'hlte', hltekor: 'hlte', hltetmo: 'hlte',
  hotdog: 'guacamole', hotdogb: 'guacamoleb', I003D: 'obiwan', I006D: 'sake', i9305: 'i9300',
  jagnm: 'jag3gds', jflteatt: 'jflte', jfltespr: 'jflte', jfltevzw: 'jflte', jfltexx: 'jflte',
  jfvelte: 'jflte', joan: 'v30', karin_windy: 'karin', kccat6: 'klte', klteaio: 'klte', kltechn: 'klte',
  kltechnduo: 'klte', klteduos: 'klte', kltedv: 'klte', kltekdi: 'klte', kltekor: 'klte', l01k: 'v30',
  lentislte: 'klte', ls990: 'g3', ls997: 'v20', lt03lte: 'lt03wifi', m5_tab: 'm5', m7vzw: 'm7', m8d: 'm8',
  maguro: 'tuna', mdarcy: 'foster', mdarcy_tab: 'foster', Mi439: 'Mi439_variant1', Mi8917: 'Mi8917_variant1',
  Mi8937: 'land', mondrian: 'mondrian_variant1', n5110: 'n5100', n5120: 'n5100', nicepool_rtk: 'nicepool',
  nx651j: 'nx651j_variant1', nx659j: 'nx659j_variant1', nx_tab: 'nx', odroidc4_tab: 'odroidc4',
  onclite: 'onclite_variant1', oppen: 'ohm', pdx268: 'pdx257', peridot: 'peridot_variant1',
  pollux_windy: 'pollux', porg_tab: 'porg', pyrite: 'ingot', quill_tab: 'quill', radxa02_tab: 'radxa02',
  radxa02pro_tab: 'radxa02pro', radxa0_tab: 'radxa0', rhannah: 'hannah', rs988: 'g5', s3ve3gds: 'i9300',
  s3ve3gjv: 'i9300', s3ve3gxx: 'i9300', sailfish: 'marlin', sargo: 'b4s4', surnia: 'otus', t6vzw: 't6',
  toro: 'tuna', toroplus: 'tuna', us996: 'v20', us996d: 'v20', us997: 'g6', vela: 'pyxis',
  vermeer: 'vermeer_variant1', vs985: 'g3', vs995: 'v20', YTX703F: 'YTX703', YTX703L: 'YTX703', Z008: 'Z00A',
  Z00D: 'Z00A', Z00L: 'Z00T',
};

/**
 * Codenames with no render on the wiki (no image, or no wiki page at all).
 * Checked against wiki images/devices on 2026-12-05; jkm (Huawei Y9 2019, not a
 * LineageOS device: no wiki page, images/devices/jkm.png is 404) on 2026-12-06.
 */
const NO_WIKI_IMAGE = new Set<string>(['find7s', 'hiaeuhl', 'hiaeul', 't0ltekor', 'raphael', 'any', 'arm64_bgS', 'jkm']);

const WIKI_IMAGE_BASE = 'https://wiki.lineageos.org/images/devices/';

/** Letters, digits, "_" and "-" only, as in every LineageOS codename. */
const CODENAME_PATTERN = /^[A-Za-z0-9_-]{1,40}$/;

/** Where the device picture comes from, for credits and tooltips. */
export const DEVICE_PHOTO_CREDIT = {
  text: 'Device renders: LineageOS Wiki, © The LineageOS Project, CC BY-SA 3.0',
  url: 'https://wiki.lineageos.org/devices/',
  licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
} as const;

/**
 * Returns the URL of the real render of this exact device, or null when the
 * LineageOS Wiki has none. We never fall back to a look-alike picture of
 * another device from the same maker.
 */
export function getDevicePhoto(codename?: string): string | null {
  const code = (codename || '').trim();
  // Only real codename shapes are looked up; free text typed into a search box
  // is never sent to the wiki.
  if (!CODENAME_PATTERN.test(code) || NO_WIKI_IMAGE.has(code)) return null;
  if (BUNDLED_DEVICE_PHOTOS.has(code)) {
    return `${import.meta.env.BASE_URL}assets/devices/${code}.webp`;
  }
  const image = Object.hasOwn(WIKI_IMAGE_ALIASES, code) ? WIKI_IMAGE_ALIASES[code] : code;
  return `${WIKI_IMAGE_BASE}${encodeURIComponent(image)}.png`;
}
