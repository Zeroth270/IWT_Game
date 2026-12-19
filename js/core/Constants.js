export const GAME_WIDTH = 1280;
export const GAME_HEIGHT = 720;

export const PHYSICS = {
    GRAVITY: 1750,
    MAX_FALL_SPEED: 980,
    MOVE_ACCEL: 2400,
    MOVE_DECEL: 2800,
    AIR_ACCEL: 1700,
    AIR_DECEL: 900,
    MAX_RUN_SPEED: 310,
    MAX_WALK_SPEED: 190,
    JUMP_FORCE: -630,
    JUMP_CUT_MULTIPLIER: 0.48,
    COYOTE_TIME: 0.11,
    JUMP_BUFFER: 0.12,
    DASH_SPEED: 700,
    DASH_DURATION: 0.18,
    DASH_COOLDOWN: 0.55
};

export const WEAPON_TIERS = [
    {
        level: 1,
        name: 'Dormant',
        damage: 18,
        rangeBonus: 0,
        flameIntensity: 0.25,
        shardCost: 0,
        description: 'Weathered dark-steel katana with a faint ember.'
    },
    {
        level: 2,
        name: 'Awakening',
        damage: 27,
        rangeBonus: 8,
        flameIntensity: 0.55,
        shardCost: 8,
        description: 'Ancient golden runes ignite along the curved blade.'
    },
    {
        level: 3,
        name: 'Radiant',
        damage: 38,
        rangeBonus: 16,
        flameIntensity: 0.82,
        shardCost: 16,
        description: 'Solar fire trails every slash with searing arcs.'
    },
    {
        level: 4,
        name: 'Eternal',
        damage: 54,
        rangeBonus: 24,
        flameIntensity: 1.0,
        shardCost: 28,
        description: 'Fully awakened legendary blade of the Eternal Flame.'
    }
];

export const ABILITIES = {
    PULSE: 'pulse',
    LIGHT_DASH: 'light_dash',
    LIGHT_SHIELD: 'light_shield',
    LIGHT_WAVE: 'light_wave',
    ETERNAL_SUNRISE: 'eternal_sunrise'
};

export const WORLD_META = [
    { id: 1, name: 'The Forgotten Woods', subtitle: 'Abandoned Enchanted Forest', boss: 'The Hollow Guardian', rewardAbility: 'Light Dash' },
    { id: 2, name: 'The Fallen Kingdom', subtitle: 'Ruined Royal Citadel', boss: 'Ash-Crowned Warden', rewardAbility: 'Light Shield' },
    { id: 3, name: 'The Crystal Depths', subtitle: 'Subterranean Luminescent Caverns', boss: 'Prism Leviathan', rewardAbility: 'Light Wave' },
    { id: 4, name: 'The Silent Village', subtitle: 'Haunted Memory Sanctum', boss: 'The Mourning Specter', rewardAbility: 'Eternal Sunrise' },
    { id: 5, name: 'The Eternal Abyss', subtitle: 'Sanctuary of the Lost Sun', boss: 'Vaelor, Eclipse Sovereign', rewardAbility: 'Dawn Restored' }
];
