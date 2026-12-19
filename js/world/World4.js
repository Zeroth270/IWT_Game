import { Enemy } from '../entities/Enemy.js';
import { Boss } from '../entities/Boss.js';

export function createWorld4() {
    const platforms = [
        { x: 0, y: 560, width: 780, height: 180 },
        { x: 840, y: 490, width: 200, height: 20, oneWay: true },
        { x: 1100, y: 560, width: 760, height: 180 },
        { x: 1360, y: 410, width: 180, height: 20, hidden: true, revealedTimer: 0 },
        { x: 1940, y: 540, width: 920, height: 200 },
        { x: 2240, y: 410, width: 220, height: 20, oneWay: true },
        { id: 'w4_gate', x: 2780, y: 340, width: 36, height: 200, isGate: true, open: false },
        // Graveyard Boss Arena
        { x: 2860, y: 560, width: 1140, height: 180 },
        { x: 3060, y: 420, width: 160, height: 18, oneWay: true },
        { x: 3560, y: 420, width: 160, height: 18, oneWay: true },
        { x: 3970, y: 0, width: 40, height: 720 }
    ];

    const decor = [
        { type: 'checkpoint', id: 'cp_w4_1', x: 1180, y: 560, activated: false },
        { type: 'checkpoint', id: 'cp_w4_2', x: 2680, y: 540, activated: false },
        { type: 'switch', id: 'sw_w4_1', x: 2350, y: 410, activated: false, requiresPulse: true, targetGate: 'w4_gate' }
    ];

    const shards = [
        { id: 'w4_s1', x: 940, y: 445, value: 1, collected: false },
        { id: 'w4_s2', x: 1450, y: 365, value: 2, collected: false },
        { id: 'w4_s3', x: 2080, y: 495, value: 2, collected: false },
        { id: 'w4_s4', x: 2350, y: 365, value: 2, collected: false }
    ];

    const inscriptions = [
        {
            id: 'ins_w4_1',
            x: 240,
            y: 520,
            speaker: 'Silent Villager',
            tag: 'MEMORY',
            text: 'Our lanterns went out one by one. Even our names faded into the mist... Remember us, bearer of the last spark.'
        },
        {
            id: 'ins_w4_2',
            x: 2020,
            y: 500,
            speaker: 'Aren',
            tag: 'ABILITY',
            text: 'Press K (or X) to project a Light Shield or unleash a piercing Light Wave!'
        }
    ];

    const enemies = [
        new Enemy('lost_soul', 600, 440, 440, 740),
        new Enemy('forest_stalker', 1280, 510, 1140, 1520),
        new Enemy('corrupted_knight', 1620, 490, 1480, 1820),
        new Enemy('abyss_guardian', 2380, 470, 2140, 2620)
    ];

    const boss = new Boss(4, 3660, 440, 2900, 3950);

    const areas = [
        { name: 'Foggy Marketplace', minX: 0, maxX: 1100 },
        { name: 'Hollowed Streets', minX: 1100, maxX: 1940 },
        { name: 'Forgotten Graveyard', minX: 1940, maxX: 2860 },
        { name: 'Sanctum of Mourning', minX: 2860, maxX: 4000 }
    ];

    return {
        id: 4,
        name: 'World 4 – The Silent Village',
        width: 4000,
        height: 720,
        spawn: { x: 100, y: 480 },
        bossTriggerX: 2980,
        musicTrack: 'world4',
        platforms,
        hazards: [],
        waterfalls: [],
        decor,
        shards,
        inscriptions,
        enemies,
        boss,
        areas
    };
}
