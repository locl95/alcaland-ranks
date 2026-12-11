import { ClassicMode } from '@/features/views/api/view-types.ts';
import { RealmOption } from '@/games/wow/constants/realm-option.ts';

// From Blizzard's realm status (worldofwarcraft.blizzard.com/en-us/classic1x/<region>/server-status),
// December 2026. It lists Era and Hardcore realms together; Season of Discovery's are left out.
const ERA_EU: RealmOption[] = [
  { label: 'Amnennar', slug: 'amnennar' },
  { label: 'Ashbringer', slug: 'ashbringer' },
  { label: 'Auberdine', slug: 'auberdine' },
  { label: 'Bloodfang', slug: 'bloodfang' },
  { label: 'Celebras', slug: 'celebras' },
  { label: 'Chromie (RU)', slug: 'chromie-ru' },
  { label: "Dragon's Call", slug: 'dragons-call' },
  { label: 'Dragonfang', slug: 'dragonfang' },
  { label: 'Dreadmist', slug: 'dreadmist' },
  { label: 'Earthshaker', slug: 'earthshaker' },
  { label: 'Everlook', slug: 'everlook' },
  { label: 'Finkle', slug: 'finkle' },
  { label: 'Firemaw', slug: 'firemaw' },
  { label: 'Flamegor (RU)', slug: 'flamegor-ru' },
  { label: 'Flamelash', slug: 'flamelash' },
  { label: 'Gandling', slug: 'gandling' },
  { label: 'Gehennas', slug: 'gehennas' },
  { label: 'Golemagg', slug: 'golemagg' },
  { label: 'Harbinger of Doom (RU)', slug: 'harbinger-of-doom-ru' },
  { label: 'Heartstriker', slug: 'heartstriker' },
  { label: 'Hydraxian Waterlords', slug: 'hydraxian-waterlords' },
  { label: 'Judgement', slug: 'judgement' },
  { label: 'Lakeshire', slug: 'lakeshire' },
  { label: 'Lucifron', slug: 'lucifron' },
  { label: 'Mandokir', slug: 'mandokir' },
  { label: 'Mirage Raceway', slug: 'mirage-raceway' },
  { label: 'Mograine', slug: 'mograine' },
  { label: 'Nethergarde Keep', slug: 'nethergarde-keep' },
  { label: 'Noggenfogger', slug: 'noggenfogger' },
  { label: 'Patchwerk', slug: 'patchwerk' },
  { label: 'Pyrewood Village', slug: 'pyrewood-village' },
  { label: 'Razorfen', slug: 'razorfen' },
  { label: 'Razorgore', slug: 'razorgore' },
  { label: "Rhok'delar (RU)", slug: 'rhokdelar-ru' },
  { label: 'Shazzrah', slug: 'shazzrah' },
  { label: 'Skullflame', slug: 'skullflame' },
  { label: 'Stonespine', slug: 'stonespine' },
  { label: 'Sulfuron', slug: 'sulfuron' },
  { label: 'Ten Storms', slug: 'ten-storms' },
  { label: 'Transcendence', slug: 'transcendence' },
  { label: 'Venoxis', slug: 'venoxis' },
  { label: 'Wyrmthalak (RU)', slug: 'wyrmthalak-ru' },
  { label: 'Zandalar Tribe', slug: 'zandalar-tribe' },
];

const HARDCORE_EU: RealmOption[] = [
  { label: "Nek'Rosh", slug: 'nekrosh' },
  { label: 'Soulseeker', slug: 'soulseeker' },
  { label: 'Stitches', slug: 'stitches' },
];

const ERA_US: RealmOption[] = [
  { label: 'Anathema', slug: 'anathema' },
  { label: 'Arcanite Reaper', slug: 'arcanite-reaper' },
  { label: 'Arugal', slug: 'arugal' },
  { label: 'Ashkandi', slug: 'ashkandi' },
  { label: 'Atiesh', slug: 'atiesh' },
  { label: 'Azuresong', slug: 'azuresong' },
  { label: 'Benediction', slug: 'benediction' },
  { label: 'Bigglesworth', slug: 'bigglesworth' },
  { label: 'Blaumeux', slug: 'blaumeux' },
  { label: 'Bloodsail Buccaneers', slug: 'bloodsail-buccaneers' },
  { label: 'Deviate Delight', slug: 'deviate-delight' },
  { label: 'Earthfury', slug: 'earthfury' },
  { label: 'Faerlina', slug: 'faerlina' },
  { label: 'Fairbanks', slug: 'fairbanks' },
  { label: 'Felstriker', slug: 'felstriker' },
  { label: 'Grobbulus', slug: 'grobbulus' },
  { label: 'Heartseeker', slug: 'heartseeker' },
  { label: 'Herod', slug: 'herod' },
  { label: 'Incendius', slug: 'incendius' },
  { label: 'Kirtonos', slug: 'kirtonos' },
  { label: 'Kromcrush', slug: 'kromcrush' },
  { label: 'Kurinnaxx', slug: 'kurinnaxx' },
  { label: 'Loatheb', slug: 'loatheb' },
  { label: 'Mankrik', slug: 'mankrik' },
  { label: 'Myzrael', slug: 'myzrael' },
  { label: 'Netherwind', slug: 'netherwind' },
  { label: 'Old Blanchy', slug: 'old-blanchy' },
  { label: 'Pagle', slug: 'pagle' },
  { label: 'Rattlegore', slug: 'rattlegore' },
  { label: 'Remulos', slug: 'remulos' },
  { label: 'Skeram', slug: 'skeram' },
  { label: 'Smolderweb', slug: 'smolderweb' },
  { label: 'Stalagg', slug: 'stalagg' },
  { label: "Sul'thraze", slug: 'sulthraze' },
  { label: 'Sulfuras', slug: 'sulfuras' },
  { label: 'Thalnos', slug: 'thalnos' },
  { label: 'Thunderfury', slug: 'thunderfury' },
  { label: 'Westfall', slug: 'westfall' },
  { label: 'Whitemane', slug: 'whitemane' },
  { label: 'Windseeker', slug: 'windseeker' },
  { label: 'Yojamba', slug: 'yojamba' },
];

const HARDCORE_US: RealmOption[] = [
  { label: 'Defias Pillager', slug: 'defias-pillager' },
  { label: 'Doomhowl', slug: 'doomhowl' },
  { label: 'Skull Rock', slug: 'skull-rock' },
];

/**
 * The realms of a mode. Era and Hardcore share Blizzard's namespace, so the backend would find an
 * Era character in a Hardcore ladder: only offering the mode's own realms keeps them apart.
 */
export function realmsOf(mode: ClassicMode, region: string): RealmOption[] {
  const isUs = region.toLowerCase() === 'us';
  if (mode === 'ERA') return isUs ? ERA_US : ERA_EU;
  if (mode === 'ERA_HARDCORE') return isUs ? HARDCORE_US : HARDCORE_EU;
  return [];
}

const realmsOfRegion = (region: string): RealmOption[] => [
  ...realmsOf('ERA', region),
  ...realmsOf('ERA_HARDCORE', region),
];

/** The slug of a realm given as a slug, as the form does, or by name, as /data does. */
export function toRealmSlug(realm: string, region: string): string {
  const match = realmsOfRegion(region).find((r) => r.slug === realm || r.label === realm);
  return match?.slug ?? realm.trim().toLowerCase().replace(/'/g, '').replace(/\s+/g, '-');
}

export const toRealmLabel = (realm: string, region: string): string =>
  realmsOfRegion(region).find((r) => r.slug === realm)?.label ?? realm;
