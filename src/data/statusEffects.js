// Statuses that the buff_user / debuff_target sticker attributes can roll, in the game's own list order.
// The game gives the first three entries of each list an amount of 1; every other status gets 3.
export const buffStatuses = [
    { path: "res://data/status_effects/cottoned_on.tres", icon: "/icons/status/cottoned_on.png", name: "Cottoned On", description: "For the next round, moves that target a character who has Cottoned On are guaranteed to miss." },
    { path: "res://data/status_effects/parry_stance.tres", icon: "/icons/status/parry_stance.png", name: "Parry Stance", description: "Characters with Parry Stance reflect damage from the next melee attack they receive back onto the attacker." },
    { path: "res://data/status_effects/locked_on.tres", icon: "/icons/status/locked_on.png", name: "Locked On", description: "Characters with Locked On cannot miss." },
    { path: "res://data/status_effects/multistrike.tres", icon: "/icons/status/multistrike.png", name: "Multistrike", description: "Characters with Multistrike will use each move twice if they have enough AP for it." },
    { path: "res://data/status_effects/stat_accuracy_up.tres", icon: "/icons/status/stat_accuracy_up.png", name: "Accuracy Up", description: "Characters with Accuracy Up have their Accuracy stat raised by one half." },
    { path: "res://data/status_effects/stat_evasion_up.tres", icon: "/icons/status/stat_evasion_up.png", name: "Evasion Up", description: "Characters with Evasion Up have their Evasion stat raised by one half." },
    { path: "res://data/status_effects/stat_matk_up.tres", icon: "/icons/status/stat_matk_up.png", name: "Melee Attack Up", description: "Characters with Melee Attack Up have their Melee Attack stat raised by one half." },
    { path: "res://data/status_effects/stat_mdef_up.tres", icon: "/icons/status/stat_mdef_up.png", name: "Melee Defence Up", description: "Characters with Melee Defence Up have their Melee Defence stat raised by one half." },
    { path: "res://data/status_effects/stat_ratk_up.tres", icon: "/icons/status/stat_ratk_up.png", name: "Ranged Attack Up", description: "Characters with Ranged Attack Up have their Ranged Attack stat raised by one half." },
    { path: "res://data/status_effects/stat_rdef_up.tres", icon: "/icons/status/stat_rdef_up.png", name: "Ranged Defence Up", description: "Characters with Ranged Defence Up have their Ranged Defence stat raised by one half." },
    { path: "res://data/status_effects/stat_speed_up.tres", icon: "/icons/status/stat_speed_up.png", name: "Speed Up", description: "Characters with Speed Up have their Speed stat raised by one half." },
    { path: "res://data/status_effects/ap_boost.tres", icon: "/icons/status/ap_boost.png", name: "AP Boost", description: "Characters with AP Boost gain 1 extra AP each round." },
    { path: "res://data/status_effects/multitarget.tres", icon: "/icons/status/multitarget.png", name: "Multitarget", description: "Attacks from characters with Multitarget target the whole team." },
    { path: "res://data/status_effects/healing_leaf.tres", icon: "/icons/status/healing_leaf.png", name: "Healing Leaf", description: "Characters with Healing Leaf regain some health at the start of each turn." },
    { path: "res://data/status_effects/healing_steam.tres", icon: "/icons/status/healing_steam.png", name: "Healing Steam", description: "Characters with Healing Steam regain some health at the start of each turn." },
    { path: "res://data/status_effects/mind_meld.tres", icon: "/icons/status/mind_meld.png", name: "Mind-Meld", description: "Characters with Mind-Meld share their moves with allies." },
];

export const debuffStatuses = [
    { path: "res://data/status_effects/bomb.tres", icon: "/icons/status/bomb.png", name: "Bomb", description: "A character with Bomb will blow up at the end of their next turn if it’s not passed on by a melee attack." },
    { path: "res://data/status_effects/flinch.tres", icon: "/icons/status/flinch.png", name: "Flinched", description: "A character that flinches skips its next turn." },
    { path: "res://data/status_effects/resonance.tres", icon: "/icons/status/resonance.png", name: "Resonance", description: "Each time Resonance is inflicted on a character it adds to a counter. When the counter reaches 3, the character is shaken apart and instantly defeated." },
    { path: "res://data/status_effects/confused.tres", icon: "/icons/status/confused.png", name: "Confused", description: "Confused characters may use the wrong move or target the wrong character." },
    { path: "res://data/status_effects/glass_bonds.tres", icon: "/icons/status/glass_bonds.png", name: "Glass Bonds", description: "Characters with Glass Bonds take damage each time they transform." },
    { path: "res://data/status_effects/leeched.tres", icon: "/icons/status/leeched.png", name: "Leeched", description: "Leeched characters take damage at the end of their turn. Opponents are healed by the amount of health taken off." },
    { path: "res://data/status_effects/poisoned.tres", icon: "/icons/status/poisoned.png", name: "Poisoned", description: "Poisoned characters take damage at the end of their turn." },
    { path: "res://data/status_effects/shrapnel.tres", icon: "/icons/status/shrapnel.png", name: "Shrapnel", description: "Characters with Shrapnel take damage each time they transform." },
    { path: "res://data/status_effects/sleep.tres", icon: "/icons/status/sleep.png", name: "Sleep", description: "Sleeping characters can’t use the moves they normally have." },
    { path: "res://data/status_effects/stat_accuracy_down.tres", icon: "/icons/status/stat_accuracy_down.png", name: "Accuracy Down", description: "Characters with Accuracy Down have their Accuracy stat lowered by one third." },
    { path: "res://data/status_effects/stat_evasion_down.tres", icon: "/icons/status/stat_evasion_down.png", name: "Evasion Down", description: "Characters with Evasion Down have their Evasion stat lowered by one third." },
    { path: "res://data/status_effects/stat_matk_down.tres", icon: "/icons/status/stat_matk_down.png", name: "Melee Attack Down", description: "Characters with Melee Attack Down have their Melee Attack stat lowered by one third." },
    { path: "res://data/status_effects/stat_mdef_down.tres", icon: "/icons/status/stat_mdef_down.png", name: "Melee Defence Down", description: "Characters with Melee Defence Down have their Melee Defence stat lowered by one third." },
    { path: "res://data/status_effects/stat_ratk_down.tres", icon: "/icons/status/stat_ratk_down.png", name: "Ranged Attack Down", description: "Characters with Ranged Attack Down have their Ranged Attack stat lowered by one third." },
    { path: "res://data/status_effects/stat_rdef_down.tres", icon: "/icons/status/stat_rdef_down.png", name: "Ranged Defence Down", description: "Characters with Ranged Defence Down have their Ranged Defence stat lowered by one third." },
    { path: "res://data/status_effects/stat_speed_down.tres", icon: "/icons/status/stat_speed_down.png", name: "Speed Down", description: "Characters with Speed Down have their Speed stat lowered by one third." },
    { path: "res://data/status_effects/berserk.tres", icon: "/icons/status/berserk.png", name: "Berserk", description: "Characters with Berserk can only use damaging moves." },
    { path: "res://data/status_effects/ap_drain.tres", icon: "/icons/status/ap_drain.png", name: "AP Drain", description: "Characters with AP Drain gain 1 fewer AP each round." },
    { path: "res://data/status_effects/burned.tres", icon: "/icons/status/burned.png", name: "Burned", description: "Burned characters take damage at the end of their turn." },
    { path: "res://data/status_effects/conductive.tres", icon: "/icons/status/conductive.png", name: "Conductive", description: "Conductive characters take damage whenever any Lightning-type attack is used." },
    { path: "res://data/status_effects/petrified.tres", icon: "/icons/status/petrified.png", name: "Petrified", description: "Petrified characters become Earth type and can only use Defend and Raise Shields." },
    { path: "res://data/status_effects/unitarget.tres", icon: "/icons/status/unitarget.png", name: "Unitarget", description: "Attacks from characters with Unitarget that normally target a whole team only affect a single target, and attacks that are normally single-target have reduced accuracy." },
];

export const defaultStatusAmount = (list, path) => {
    const index = list.findIndex((s) => s.path === path);
    return index >= 0 && index < 3 ? 1 : 3;
};

// Attributes that carry a status, and the field that holds it
export const statusAttributes = {
    "res://data/sticker_attributes/buff_user.tres": { field: "buff", list: buffStatuses },
    "res://data/sticker_attributes/debuff_target.tres": { field: "debuff", list: debuffStatuses },
};
