import type { Entry, EntryImages } from "@/domain/entry";

// Modelos 3D de armas convertidos desde cada juego instalado (public/models/entries/<nombre>.glb): fichas y juegos que lo usan
const weaponModels: Record<string, string[]> = {
  "colt-python-w": [
    "colt-python|half-life",
    "colt-python|half-life-blue-shift",
    "colt-python|sven-co-op",
    "colt-python|half-life-dreamcast",
  ],
  "hl2-frag-grenade-w": ["hl2-frag-grenade|half-life-2-episode-two"],
  "ep2-magnusson-device-w": ["ep2-magnusson-device|half-life-2-episode-two"],
  "tf-invis-watch-w": ["tf-invis-watch|team-fortress-2"],
  "l4d-auto-shotgun-l4d2-w": ["l4d-auto-shotgun|left-4-dead-2"],
  "l4d-pipe-bomb-l4d2-w": ["l4d-pipe-bomb|left-4-dead-2"],
  "l4d-pump-shotgun-l4d-w": ["l4d-pump-shotgun|left-4-dead"],
  "l4d-pump-shotgun-l4d2-w": ["l4d-pump-shotgun|left-4-dead-2"],
  "l4d2-chrome-shotgun-l4d2-w": ["l4d2-chrome-shotgun|left-4-dead-2"],
  "l4d2-combat-shotgun-l4d2-w": ["l4d2-combat-shotgun|left-4-dead-2"],
  "l4d-hunting-rifle-l4d-w": ["l4d-hunting-rifle|left-4-dead"],
  "l4d-hunting-rifle-l4d2-w": ["l4d-hunting-rifle|left-4-dead-2"],
  "l4d2-sniper-rifle-l4d2-w": ["l4d2-sniper-rifle|left-4-dead-2"],
  "l4d-assault-rifle-l4d-w": ["l4d-assault-rifle|left-4-dead"],
  "l4d-assault-rifle-l4d2-w": ["l4d-assault-rifle|left-4-dead-2"],
  "l4d2-ak-47-l4d2-w": ["l4d2-ak-47|left-4-dead-2"],
  "l4d2-sg552-l4d2-w": ["l4d2-sg552|left-4-dead-2"],
  "l4d2-desert-rifle-l4d2-w": ["l4d2-desert-rifle|left-4-dead-2"],
  "l4d-submachine-gun-l4d-w": ["l4d-submachine-gun|left-4-dead"],
  "l4d-submachine-gun-l4d2-w": ["l4d-submachine-gun|left-4-dead-2"],
  "l4d2-silenced-smg-l4d2-w": ["l4d2-silenced-smg|left-4-dead-2"],
  "l4d2-m60-l4d2-w": ["l4d2-m60|left-4-dead-2"],
  "l4d2-grenade-launcher-l4d2-w": ["l4d2-grenade-launcher|left-4-dead-2"],
  "l4d-m1911-pistol-l4d-w": ["l4d-m1911-pistol|left-4-dead"],
  "l4d2-p220-pistol-l4d2-w": ["l4d2-p220-pistol|left-4-dead-2"],
  "l4d2-magnum-l4d2-w": ["l4d2-magnum|left-4-dead-2"],
  "l4d2-katana-l4d2-w": ["l4d2-katana|left-4-dead-2"],
  "l4d2-machete-l4d2-w": ["l4d2-machete|left-4-dead-2"],
  "l4d2-chainsaw-l4d2-w": ["l4d2-chainsaw|left-4-dead-2"],
  "l4d2-fire-axe-l4d2-w": ["l4d2-fire-axe|left-4-dead-2"],
  "l4d2-baseball-bat-l4d2-w": ["l4d2-baseball-bat|left-4-dead-2"],
  "l4d2-cricket-bat-l4d2-w": ["l4d2-cricket-bat|left-4-dead-2"],
  "l4d2-crowbar-l4d2-w": ["l4d2-crowbar|left-4-dead-2"],
  "l4d2-electric-guitar-l4d2-w": ["l4d2-electric-guitar|left-4-dead-2"],
  "l4d2-nightstick-l4d2-w": ["l4d2-nightstick|left-4-dead-2"],
  "l4d2-golf-club-l4d2-w": ["l4d2-golf-club|left-4-dead-2"],
  "l4d2-pitchfork-l4d2-w": ["l4d2-pitchfork|left-4-dead-2"],
  "l4d2-shovel-l4d2-w": ["l4d2-shovel|left-4-dead-2"],
  "l4d-molotov-l4d-w": ["l4d-molotov|left-4-dead"],
  "l4d-molotov-l4d2-w": ["l4d-molotov|left-4-dead-2"],
  "l4d2-bile-bomb-l4d2-w": ["l4d2-bile-bomb|left-4-dead-2"],
  "l4d-first-aid-kit-l4d-w": ["l4d-first-aid-kit|left-4-dead"],
  "l4d-first-aid-kit-l4d2-w": ["l4d-first-aid-kit|left-4-dead-2"],
  "l4d2-defibrillator-l4d2-w": ["l4d2-defibrillator|left-4-dead-2"],
  "l4d-pain-pills-l4d-w": ["l4d-pain-pills|left-4-dead"],
  "l4d-pain-pills-l4d2-w": ["l4d-pain-pills|left-4-dead-2"],
  "l4d2-adrenaline-l4d2-w": ["l4d2-adrenaline|left-4-dead-2"],
  "tf-weapon-scattergun-w": ["tf-weapon-scattergun|team-fortress-2"],
  "tf-weapon-disguise-kit-w": ["tf-weapon-disguise-kit|team-fortress-2"],
  "tf-weapon-bat-w": ["tf-weapon-bat|team-fortress-2"],
  "tf-weapon-sandman-w": ["tf-weapon-sandman|team-fortress-2"],
  "tf-weapon-shotgun-w": ["tf-weapon-shotgun|team-fortress-2"],
  "tf-weapon-shovel-w": ["tf-weapon-shovel|team-fortress-2"],
  "tf-weapon-direct-hit-w": ["tf-weapon-direct-hit|team-fortress-2"],
  "tf-weapon-equalizer-w": ["tf-weapon-equalizer|team-fortress-2"],
  "tf-weapon-pain-train-w": ["tf-weapon-pain-train|team-fortress-2"],
  "tf-weapon-flamethrower-w": ["tf-weapon-flamethrower|team-fortress-2"],
  "tf-weapon-backburner-w": ["tf-weapon-backburner|team-fortress-2"],
  "tf-weapon-flare-gun-w": ["tf-weapon-flare-gun|team-fortress-2"],
  "tf-weapon-fire-axe-w": ["tf-weapon-fire-axe|team-fortress-2"],
  "tf-weapon-grenade-launcher-w": [
    "tf-weapon-grenade-launcher|team-fortress-2",
  ],
  "tf-weapon-stickybomb-launcher-w": [
    "tf-weapon-stickybomb-launcher|team-fortress-2",
  ],
  "tf-weapon-bottle-w": ["tf-weapon-bottle|team-fortress-2"],
  "tf-weapon-eyelander-w": ["tf-weapon-eyelander|team-fortress-2"],
  "tf-weapon-natascha-w": ["tf-weapon-natascha|team-fortress-2"],
  "tf-weapon-syringe-gun-w": ["tf-weapon-syringe-gun|team-fortress-2"],
  "tf-weapon-gunslinger-w": ["tf-weapon-gunslinger|team-fortress-2"],
  "tf-weapon-medigun-w": ["tf-weapon-medigun|team-fortress-2"],
  "tf-weapon-kritzkrieg-w": ["tf-weapon-kritzkrieg|team-fortress-2"],
  "tf-weapon-bonesaw-w": ["tf-weapon-bonesaw|team-fortress-2"],
  "tf-weapon-sniper-rifle-w": ["tf-weapon-sniper-rifle|team-fortress-2"],
  "tf-weapon-huntsman-w": ["tf-weapon-huntsman|team-fortress-2"],
  "tf-weapon-smg-w": ["tf-weapon-smg|team-fortress-2"],
  "tf-weapon-revolver-w": ["tf-weapon-revolver|team-fortress-2"],
  "tf-weapon-knife-w": ["tf-weapon-knife|team-fortress-2"],
  "tf-weapon-sapper-w": ["tf-weapon-sapper|team-fortress-2"],
  "tf-weapon-wrangler-w": ["tf-weapon-wrangler|team-fortress-2"],
  "tfc-weapon-tranq-gun-w": ["tfc-weapon-tranq-gun|team-fortress-classic"],
  "tfc-weapon-pipebomb-launcher-w": [
    "tfc-weapon-pipebomb-launcher|team-fortress-classic",
  ],
  "tfc-weapon-shotgun-w": ["tfc-weapon-shotgun|team-fortress-classic"],
  "tfc-weapon-super-shotgun-w": [
    "tfc-weapon-super-shotgun|team-fortress-classic",
  ],
  "tfc-weapon-nailgun-w": ["tfc-weapon-nailgun|team-fortress-classic"],
  "tfc-weapon-crowbar-w": ["tfc-weapon-crowbar|team-fortress-classic"],
  "tfc-weapon-medikit-w": ["tfc-weapon-medikit|team-fortress-classic"],
  "tfc-weapon-umbrella-w": ["tfc-weapon-umbrella|team-fortress-classic"],
  "tfc-weapon-hand-grenade-w": [
    "tfc-weapon-hand-grenade|team-fortress-classic",
  ],
  "tfc-weapon-caltrops-w": ["tfc-weapon-caltrops|team-fortress-classic"],
  "tfc-weapon-nail-grenade-w": [
    "tfc-weapon-nail-grenade|team-fortress-classic",
  ],
  "tfc-weapon-mirv-grenade-w": [
    "tfc-weapon-mirv-grenade|team-fortress-classic",
  ],
  "tfc-weapon-napalm-grenade-w": [
    "tfc-weapon-napalm-grenade|team-fortress-classic",
  ],
  "tfc-weapon-gas-grenade-w": ["tfc-weapon-gas-grenade|team-fortress-classic"],
  "tfc-weapon-emp-grenade-w": ["tfc-weapon-emp-grenade|team-fortress-classic"],
  "cs16-ak47-w": ["cs-weapon-ak47|counter-strike"],
  "cz-ak47-w": ["cs-weapon-ak47|counter-strike-condition-zero"],
  "cs16-aug-w": ["cs-weapon-aug|counter-strike"],
  "cz-aug-w": ["cs-weapon-aug|counter-strike-condition-zero"],
  "cs16-famas-w": ["cs-weapon-famas|counter-strike"],
  "cz-famas-w": ["cs-weapon-famas|counter-strike-condition-zero"],
  "cs16-galil-w": ["cs-weapon-galil|counter-strike"],
  "cz-galil-w": ["cs-weapon-galil|counter-strike-condition-zero"],
  "cs16-m4a1-w": ["cs-weapon-m4a1|counter-strike"],
  "cz-m4a1-w": ["cs-weapon-m4a1|counter-strike-condition-zero"],
  "cs16-sg552-w": ["cs-weapon-sg552|counter-strike"],
  "cz-sg552-w": ["cs-weapon-sg552|counter-strike-condition-zero"],
  "cs16-sg550-w": ["cs-weapon-sg550|counter-strike"],
  "cz-sg550-w": ["cs-weapon-sg550|counter-strike-condition-zero"],
  "cs16-scout-w": ["cs-weapon-scout|counter-strike"],
  "cz-scout-w": ["cs-weapon-scout|counter-strike-condition-zero"],
  "cs16-tmp-w": ["cs-weapon-tmp|counter-strike"],
  "cz-tmp-w": ["cs-weapon-tmp|counter-strike-condition-zero"],
  "cs16-m3-w": ["cs-weapon-m3|counter-strike"],
  "cz-m3-w": ["cs-weapon-m3|counter-strike-condition-zero"],
  "cs16-usp-w": ["cs-weapon-usp|counter-strike"],
  "cz-usp-w": ["cs-weapon-usp|counter-strike-condition-zero"],
  "cs16-p228-w": ["cs-weapon-p228|counter-strike"],
  "cz-p228-w": ["cs-weapon-p228|counter-strike-condition-zero"],
  "cs16-awp-w": ["cs-weapon-awp|counter-strike"],
  "cz-awp-w": ["cs-weapon-awp|counter-strike-condition-zero"],
  "cs16-g3sg1-w": ["cs-weapon-g3sg1|counter-strike"],
  "cz-g3sg1-w": ["cs-weapon-g3sg1|counter-strike-condition-zero"],
  "cs16-glock18-w": ["cs-weapon-glock18|counter-strike"],
  "cz-glock18-w": ["cs-weapon-glock18|counter-strike-condition-zero"],
  "cs16-deagle-w": ["cs-weapon-deagle|counter-strike"],
  "cz-deagle-w": ["cs-weapon-deagle|counter-strike-condition-zero"],
  "cs16-fiveseven-w": ["cs-weapon-fiveseven|counter-strike"],
  "cz-fiveseven-w": ["cs-weapon-fiveseven|counter-strike-condition-zero"],
  "cs16-dualies-w": ["cs-weapon-dualies|counter-strike"],
  "cz-dualies-w": ["cs-weapon-dualies|counter-strike-condition-zero"],
  "cs16-mp5-w": ["cs-weapon-mp5|counter-strike"],
  "cz-mp5-w": ["cs-weapon-mp5|counter-strike-condition-zero"],
  "cs16-mac10-w": ["cs-weapon-mac10|counter-strike"],
  "cz-mac10-w": ["cs-weapon-mac10|counter-strike-condition-zero"],
  "cs16-ump45-w": ["cs-weapon-ump45|counter-strike"],
  "cz-ump45-w": ["cs-weapon-ump45|counter-strike-condition-zero"],
  "cs16-p90-w": ["cs-weapon-p90|counter-strike"],
  "cz-p90-w": ["cs-weapon-p90|counter-strike-condition-zero"],
  "cs16-xm1014-w": ["cs-weapon-xm1014|counter-strike"],
  "cz-xm1014-w": ["cs-weapon-xm1014|counter-strike-condition-zero"],
  "cs16-m249-w": ["cs-weapon-m249|counter-strike"],
  "cz-m249-w": ["cs-weapon-m249|counter-strike-condition-zero"],
  "cs16-he-grenade-w": ["cs-weapon-he-grenade|counter-strike"],
  "cz-he-grenade-w": ["cs-weapon-he-grenade|counter-strike-condition-zero"],
  "cs16-flashbang-w": ["cs-weapon-flashbang|counter-strike"],
  "cz-flashbang-w": ["cs-weapon-flashbang|counter-strike-condition-zero"],
  "cs16-smoke-grenade-w": ["cs-weapon-smoke-grenade|counter-strike"],
  "cz-smoke-grenade-w": [
    "cs-weapon-smoke-grenade|counter-strike-condition-zero",
  ],
  "cs16-c4-w": ["cs-weapon-c4|counter-strike"],
  "cz-c4-w": ["cs-weapon-c4|counter-strike-condition-zero"],
  "cs16-knife-w": ["cs-weapon-knife|counter-strike"],
  "cz-knife-w": ["cs-weapon-knife|counter-strike-condition-zero"],
  "portal-weapon-weighted-companion-cube-w": [
    "portal-weapon-weighted-companion-cube|portal-2",
  ],
  "portal-weapon-thermal-discouragement-beam-w": [
    "portal-weapon-thermal-discouragement-beam|portal-2",
  ],
  "portal-weapon-excursion-funnel-w": [
    "portal-weapon-excursion-funnel|portal-2",
  ],
  "portal-weapon-aerial-faith-plate-w": [
    "portal-weapon-aerial-faith-plate|portal-2",
  ],
  "go-ak47-w": ["cs-weapon-ak47|counter-strike-global-offensive"],
  "go-m4a4-w": ["cs-weapon-m4a4|counter-strike-global-offensive"],
  "go-m4a1s-w": ["cs-weapon-m4a1s|counter-strike-global-offensive"],
  "go-aug-w": ["cs-weapon-aug|counter-strike-global-offensive"],
  "go-sg553-w": ["cs-weapon-sg553|counter-strike-global-offensive"],
  "go-famas-w": ["cs-weapon-famas|counter-strike-global-offensive"],
  "go-galil-w": ["cs-weapon-galil|counter-strike-global-offensive"],
  "go-awp-w": ["cs-weapon-awp|counter-strike-global-offensive"],
  "go-ssg08-w": ["cs-weapon-ssg08|counter-strike-global-offensive"],
  "go-g3sg1-w": ["cs-weapon-g3sg1|counter-strike-global-offensive"],
  "go-scar20-w": ["cs-weapon-scar20|counter-strike-global-offensive"],
  "go-glock18-w": ["cs-weapon-glock18|counter-strike-global-offensive"],
  "go-usps-w": ["cs-weapon-usps|counter-strike-global-offensive"],
  "go-p250-w": ["cs-weapon-p250|counter-strike-global-offensive"],
  "go-deagle-w": ["cs-weapon-deagle|counter-strike-global-offensive"],
  "go-fiveseven-w": ["cs-weapon-fiveseven|counter-strike-global-offensive"],
  "go-tec9-w": ["cs-weapon-tec9|counter-strike-global-offensive"],
  "go-cz75-w": ["cs-weapon-cz75|counter-strike-global-offensive"],
  "go-r8-w": ["cs-weapon-r8|counter-strike-global-offensive"],
  "go-dualies-w": ["cs-weapon-dualies|counter-strike-global-offensive"],
  "go-mp7-w": ["cs-weapon-mp7|counter-strike-global-offensive"],
  "go-mp9-w": ["cs-weapon-mp9|counter-strike-global-offensive"],
  "go-mac10-w": ["cs-weapon-mac10|counter-strike-global-offensive"],
  "go-ump45-w": ["cs-weapon-ump45|counter-strike-global-offensive"],
  "go-p90-w": ["cs-weapon-p90|counter-strike-global-offensive"],
  "go-bizon-w": ["cs-weapon-bizon|counter-strike-global-offensive"],
  "go-nova-w": ["cs-weapon-nova|counter-strike-global-offensive"],
  "go-xm1014-w": ["cs-weapon-xm1014|counter-strike-global-offensive"],
  "go-mag7-w": ["cs-weapon-mag7|counter-strike-global-offensive"],
  "go-sawedoff-w": ["cs-weapon-sawedoff|counter-strike-global-offensive"],
  "go-m249-w": ["cs-weapon-m249|counter-strike-global-offensive"],
  "go-negev-w": ["cs-weapon-negev|counter-strike-global-offensive"],
  "go-he-grenade-w": ["cs-weapon-he-grenade|counter-strike-global-offensive"],
  "go-flashbang-w": ["cs-weapon-flashbang|counter-strike-global-offensive"],
  "go-smoke-grenade-w": [
    "cs-weapon-smoke-grenade|counter-strike-global-offensive",
  ],
  "go-molotov-w": ["cs-weapon-molotov|counter-strike-global-offensive"],
  "go-decoy-grenade-w": [
    "cs-weapon-decoy-grenade|counter-strike-global-offensive",
  ],
  "go-c4-w": ["cs-weapon-c4|counter-strike-global-offensive"],
  "go-zeus-x27-w": ["cs-weapon-zeus-x27|counter-strike-global-offensive"],
  "go-knife-w": ["cs-weapon-knife|counter-strike-global-offensive"],
  "tf-weapon-pistol-w": ["tf-weapon-pistol|team-fortress-2"],
  "tf-weapon-kukri-w": ["tf-weapon-kukri|team-fortress-2"],
};

const byAppearance = new Map(
  Object.entries(weaponModels).flatMap(([name, keys]) =>
    keys.map((key) => [key, `/models/entries/${name}.glb`]),
  ),
);

function withModel(images: EntryImages, glb: string): EntryImages {
  const original = images.original ?? images.hd;
  if (!original) return images;
  const note = " · también como modelo 3D (.glb) convertido del juego";
  return {
    ...images,
    original: original.credit?.includes("modelo 3D")
      ? original
      : { ...original, credit: `${original.credit ?? ""}${note}` },
    models: { original: glb },
  };
}

// Añade el visor 3D a las armas que no lo tenían; una aparición que reutiliza la imagen de otra reutiliza su modelo
export function withWeaponModels(entries: Entry[]): Entry[] {
  const byImage = new Map<string, string>();
  for (const entry of entries)
    for (const { gameId, images } of entry.appearances) {
      const glb = byAppearance.get(`${entry.id}|${gameId}`);
      const src = images?.original?.src;
      if (glb && src && !images?.models) byImage.set(src, glb);
    }
  return entries.map((entry) => ({
    ...entry,
    appearances: entry.appearances.map((appearance) => {
      const { images, gameId } = appearance;
      if (!images || images.models) return appearance;
      const glb =
        byAppearance.get(`${entry.id}|${gameId}`) ??
        byImage.get(images.original?.src ?? "");
      return glb
        ? { ...appearance, images: withModel(images, glb) }
        : appearance;
    }),
  }));
}
