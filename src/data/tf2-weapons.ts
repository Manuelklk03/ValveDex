// Armas de TF2 y las variantes que permite el juego (items_game.txt). Modelos en public/models/tf2. © Valve
export type Tf2Weapon = {
  // Brazos de la clase y ranura de su animación de inspeccionar (null: no tiene)
  arms: string;
  slot: string | null;
  model: string;
  gold?: string;
  festive?: string;
  // Matabots: nombre de la variante y cabeza de robot. No admiten festivizado
  bots?: [label: string, head: string][];
};

// prettier-ignore
export const tf2Weapons: Record<string, Tf2Weapon> = {
  "tf-weapon-scattergun": {"arms":"scout","slot":"primary","model":"c_scattergun","gold":"c_scattergun-gold","festive":"c_scattergun_festivizer","bots":[["Silver Botkiller Mk.I","fob_h_scattergun-0"],["Gold Botkiller Mk.I","fob_h_scattergun-2"],["Rust Botkiller Mk.I","fob_h_scattergun-4"],["Blood Botkiller Mk.I","fob_h_scattergun-6"],["Carbonado Botkiller Mk.I","fob_h_scattergun_diamond-2"],["Diamond Botkiller Mk.I","fob_h_scattergun_diamond-0"],["Silver Botkiller Mk.II","fob_e_scattergun-0"],["Gold Botkiller Mk.II","fob_e_scattergun-2"]]},
  "tf-rocket-launcher": {"arms":"soldier","slot":"primary","model":"c_rocketlauncher","gold":"c_rocketlauncher-gold","festive":"c_rocketlauncher_festivizer","bots":[["Silver Botkiller Mk.I","fob_h_rocketlauncher-0"],["Gold Botkiller Mk.I","fob_h_rocketlauncher-2"],["Rust Botkiller Mk.I","fob_h_rocketlauncher-4"],["Blood Botkiller Mk.I","fob_h_rocketlauncher-6"],["Carbonado Botkiller Mk.I","fob_h_rocketlauncher_diamond-2"],["Diamond Botkiller Mk.I","fob_h_rocketlauncher_diamond-0"],["Silver Botkiller Mk.II","fob_e_rocketlauncher-0"],["Gold Botkiller Mk.II","fob_e_rocketlauncher-2"]]},
  "tf-weapon-flamethrower": {"arms":"pyro","slot":"primary","model":"c_flamethrower","gold":"c_flamethrower-gold","festive":"c_flamethrower_festivizer","bots":[["Silver Botkiller Mk.I","fob_h_flamethrower-0"],["Gold Botkiller Mk.I","fob_h_flamethrower-2"],["Rust Botkiller Mk.I","fob_h_flamethrower-4"],["Blood Botkiller Mk.I","fob_h_flamethrower-6"],["Carbonado Botkiller Mk.I","fob_h_flamethrower_diamond-2"],["Diamond Botkiller Mk.I","fob_h_flamethrower_diamond-0"],["Silver Botkiller Mk.II","fob_e_flamethrower-0"],["Gold Botkiller Mk.II","fob_e_flamethrower-2"]]},
  "tf-weapon-grenade-launcher": {"arms":"demo","slot":"secondary","model":"c_grenadelauncher","gold":"c_grenadelauncher-gold","festive":"c_grenadelauncher_festivizer"},
  "tf-weapon-stickybomb-launcher": {"arms":"demo","slot":"primary","model":"c_stickybomb_launcher","gold":"c_stickybomb_launcher-gold","festive":"c_stickybomb_launcher_festivizer","bots":[["Silver Botkiller Mk.I","fob_h_stickybomb-0"],["Gold Botkiller Mk.I","fob_h_stickybomb-2"],["Rust Botkiller Mk.I","fob_h_stickybomb-4"],["Blood Botkiller Mk.I","fob_h_stickybomb-6"],["Carbonado Botkiller Mk.I","fob_h_stickybomb_diamond-2"],["Diamond Botkiller Mk.I","fob_h_stickybomb_diamond-0"],["Silver Botkiller Mk.II","fob_e_stickybomb-0"],["Gold Botkiller Mk.II","fob_e_stickybomb-2"]]},
  "tf-minigun": {"arms":"heavy","slot":"primary","model":"c_minigun","gold":"c_minigun-gold","festive":"c_minigun_festivizer","bots":[["Silver Botkiller Mk.I","fob_h_minigun-0"],["Gold Botkiller Mk.I","fob_h_minigun-2"],["Rust Botkiller Mk.I","fob_h_minigun-4"],["Blood Botkiller Mk.I","fob_h_minigun-6"],["Carbonado Botkiller Mk.I","fob_h_minigun_diamond-2"],["Diamond Botkiller Mk.I","fob_h_minigun_diamond-0"],["Silver Botkiller Mk.II","fob_e_minigun-0"],["Gold Botkiller Mk.II","fob_e_minigun-2"]]},
  "tf-wrench": {"arms":"engineer","slot":"melee","model":"c_wrench","gold":"c_wrench-gold","festive":"c_wrench_festivizer","bots":[["Silver Botkiller Mk.I","fob_h_wrench-0"],["Gold Botkiller Mk.I","fob_h_wrench-2"],["Rust Botkiller Mk.I","fob_h_wrench-4"],["Blood Botkiller Mk.I","fob_h_wrench-6"],["Carbonado Botkiller Mk.I","fob_h_wrench_diamond-2"],["Diamond Botkiller Mk.I","fob_h_wrench_diamond-0"],["Silver Botkiller Mk.II","fob_e_wrench-0"],["Gold Botkiller Mk.II","fob_e_wrench-2"]]},
  "tf-weapon-medigun": {"arms":"medic","slot":"secondary","model":"c_medigun","gold":"c_medigun-gold","festive":"c_medigun_festivizer","bots":[["Silver Botkiller Mk.I","fob_h_medigun-0"],["Gold Botkiller Mk.I","fob_h_medigun-2"],["Rust Botkiller Mk.I","fob_h_medigun-4"],["Blood Botkiller Mk.I","fob_h_medigun-6"],["Carbonado Botkiller Mk.I","fob_h_medigun_diamond-2"],["Diamond Botkiller Mk.I","fob_h_medigun_diamond-0"],["Silver Botkiller Mk.II","fob_e_medigun-0"],["Gold Botkiller Mk.II","fob_e_medigun-2"]]},
  "tf-weapon-sniper-rifle": {"arms":"sniper","slot":"primary","model":"c_sniperrifle","gold":"c_sniperrifle-gold","festive":"c_sniperrifle_festivizer","bots":[["Silver Botkiller Mk.I","fob_h_sniperrifle-0"],["Gold Botkiller Mk.I","fob_h_sniperrifle-2"],["Rust Botkiller Mk.I","fob_h_sniperrifle-4"],["Blood Botkiller Mk.I","fob_h_sniperrifle-6"],["Carbonado Botkiller Mk.I","fob_h_sniperrifle_diamond-2"],["Diamond Botkiller Mk.I","fob_h_sniperrifle_diamond-0"],["Silver Botkiller Mk.II","fob_e_sniperrifle-0"],["Gold Botkiller Mk.II","fob_e_sniperrifle-2"]]},
  "tf-weapon-knife": {"arms":"spy","slot":"melee","model":"c_knife","gold":"c_knife-gold","festive":"c_knife_festivizer","bots":[["Silver Botkiller Mk.I","fob_h_knife-0"],["Gold Botkiller Mk.I","fob_h_knife-2"],["Rust Botkiller Mk.I","fob_h_knife-4"],["Blood Botkiller Mk.I","fob_h_knife-6"],["Carbonado Botkiller Mk.I","fob_h_knife_diamond-2"],["Diamond Botkiller Mk.I","fob_h_knife_diamond-0"],["Silver Botkiller Mk.II","fob_e_knife-0"],["Gold Botkiller Mk.II","fob_e_knife-2"]]},
  "tf-weapon-smg": {"arms":"sniper","slot":"secondary","model":"c_smg","gold":"c_smg-gold","festive":"c_smg_festivizer"},
  "tf-weapon-pistol": {"arms":"engineer","slot":"secondary","model":"c_pistol","festive":"c_pistol_festivizer"},
  "tf-weapon-syringe-gun": {"arms":"medic","slot":"primary","model":"c_syringegun"},
  "tf-weapon-revolver": {"arms":"spy","slot":"secondary","model":"c_revolver","festive":"c_revolver_festivizer"},
  "tf-weapon-bat": {"arms":"scout","slot":"melee","model":"c_bat","festive":"c_bat_festivizer"},
  "tf-weapon-bonesaw": {"arms":"medic","slot":"melee","model":"c_bonesaw","festive":"c_bonesaw_festivizer"},
  "tf-weapon-bottle": {"arms":"demo","slot":"melee","model":"c_bottle","festive":"c_bottle_festivizer"},
  "tf-weapon-kukri": {"arms":"sniper","slot":"melee","model":"c_machete","festive":"c_machete_festivizer"},
  "tf-weapon-fire-axe": {"arms":"pyro","slot":"melee","model":"c_fireaxe_pyro","festive":"c_fireaxe_pyro_festivizer"},
  "tf-weapon-shovel": {"arms":"soldier","slot":"melee","model":"c_shovel","festive":"c_shovel_festivizer"},
  "tf-weapon-shotgun": {"arms":"engineer","slot":"primary","model":"c_shotgun","festive":"c_shotgun_festivizer"},
  "tf-weapon-backburner": {"arms":"pyro","slot":"primary","model":"c_backburner","festive":"c_flamethrower_festivizer"},
  "tf-weapon-direct-hit": {"arms":"soldier","slot":"primary","model":"c_directhit","festive":"c_directhit_festivizer"},
  "tf-weapon-equalizer": {"arms":"soldier","slot":"melee","model":"c_pickaxe_s2","festive":"c_pickaxe_festivizer"},
  "tf-weapon-eyelander": {"arms":"demo","slot":"melee","model":"c_claymore","gold":"c_claymore-gold","festive":"c_claymore_festivizer"},
  "tf-weapon-huntsman": {"arms":"sniper","slot":"item2","model":"c_bow","festive":"c_bow_festivizer"},
  "tf-weapon-kritzkrieg": {"arms":"medic","slot":"secondary","model":"c_medigun"},
  "tf-weapon-natascha": {"arms":"heavy","slot":"primary","model":"c_minigun_natascha","festive":"c_minigun_festivizer"},
  "tf-weapon-sandman": {"arms":"scout","slot":"melee","model":"c_wooden_bat","festive":"c_wooden_bat_festivizer"},
  "tf-weapon-pain-train": {"arms":"demo","slot":"melee","model":"c_paintrain","festive":"c_paintrain_festivizer"},
  "tf-weapon-wrangler": {"arms":"engineer","slot":"item1","model":"c_wrangler","festive":"c_wrangler_festivizer"},
  "tf-weapon-flare-gun": {"arms":"pyro","slot":"item1","model":"c_flaregun_pyro","festive":"c_flaregun_pyro_festivizer"},
  "tf-weapon-sapper": {"arms":"spy","slot":"building","model":"c_sapper","festive":"c_sapper_festivizer"},
};
