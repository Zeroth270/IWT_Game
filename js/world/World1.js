import { Enemy } from '../entities/Enemy.js';
import { Boss } from '../entities/Boss.js';

export function createWorld1() {
    const platforms = [
        // Area 1: The Silent Entrance (0 - 1150)
        { x: 0, y: 560, width: 520, height: 180 },
        { x: 580, y: 510, width: 220, height: 22, oneWay: true },
        { x: 840, y: 560, width: 340, height: 180 },

        // Area 2: Whispering Trees (1180 - 2350)
        { x: 1180, y: 560, width: 580, height: 180 },
        { x: 1360, y: 420, width: 150, height: 20, oneWay: true },
        { x: 1560, y: 310, width: 170, height: 20, hidden: true, revealedTimer: 0 },
        { x: 1820, y: 520, width: 520, height: 220 },
        { x: 1960, y: 380, width: 180, height: 20, oneWay: true },

        // Area 3: The Broken Crossing (2340 - 3500)
        { x: 2420, y: 520, width: 170, height: 200 },
        { x: 2660, y: 460, width: 140, height: 20, hidden: true, revealedTimer: 0 },
        { x: 2870, y: 520, width: 240, height: 200 },
        { x: 3180, y: 450, width: 160, height: 20, oneWay: true },
        { x: 3380, y: 560, width: 200, height: 180 },

        // Area 4: Forgotten Shrine (3580 - 4550)
        { x: 3580, y: 560, width: 970, height: 180 },
        { x: 3780, y: 420, width: 180, height: 20, oneWay: true },
        { x: 4060, y: 330, width: 180, height: 20, oneWay: true },
        // Sanctuary Gate unlocked by activating both shrine switches
        { id: 'w1_gate', x: 4460, y: 360, width: 36, height: 200, isGate: true, open: false },

        // Area 5: The Hollow Guardian Boss Arena (4550 - 5600)
        { x: 4550, y: 560, width: 1050, height: 180 },
        { x: 4720, y: 430, width: 140, height: 18, oneWay: true },
        { x: 5200, y: 430, width: 140, height: 18, oneWay: true },
        // Arena Boundary Wall
        { x: 5570, y: 0, width: 40, height: 720 }
    ];

    const hazards = [
        { x: 2610, y: 690, width: 250, height: 30, damage: 25 },
        { x: 3120, y: 690, width: 250, height: 30, damage: 25 }
    ];

    const waterfalls = [
        { x: 2680, y: 120, width: 70, height: 590 },
        { x: 3210, y: 150, width: 55, height: 560 }
    ];

    const decor = [
        { type: 'mushroom', x: 340, y: 560 },
        { type: 'mushroom', x: 1290, y: 560 },
        { type: 'mushroom', x: 1900, y: 520 },
        { type: 'checkpoint', id: 'cp_w1_1', x: 1860, y: 520, activated: false },
        { type: 'checkpoint', id: 'cp_w1_2', x: 4350, y: 560, activated: false },
        { type: 'switch', id: 'sw_w1_1', x: 3870, y: 420, activated: false, requiresPulse: true, targetGate: 'w1_gate' },
        { type: 'switch', id: 'sw_w1_2', x: 4150, y: 330, activated: false, requiresPulse: true, targetGate: 'w1_gate' }
    ];

    const shards = [
        { id: 'w1_s1', x: 440, y: 515, value: 1, collected: false },
        { id: 'w1_s2', x: 690, y: 465, value: 1, collected: false },
        { id: 'w1_s3', x: 1430, y: 375, value: 1, collected: false },
        { id: 'w1_s4', x: 1640, y: 265, value: 2, collected: false }, // Hidden platform reward
        { id: 'w1_s5', x: 2050, y: 335, value: 1, collected: false },
        { id: 'w1_s6', x: 2730, y: 415, value: 2, collected: false },
        { id: 'w1_s7', x: 3255, y: 405, value: 1, collected: false },
        { id: 'w1_s8', x: 4140, y: 285, value: 2, collected: false }
    ];

    const inscriptions = [
        {
            id: 'ins_w1_1',
            x: 240,
            y: 520,
            speaker: 'Ancient Stone',
            tag: 'TUTORIAL',
            text: 'Move with A/D, Jump with Space, and swing Solbringer with J. Hold J for a Charged Slash, or press F to release a Solheart Light Pulse.'
        },
        {
            id: 'ins_w1_2',
            x: 1520,
            y: 520,
            speaker: 'Aren',
            tag: 'MEMORY',
            text: 'The Solheart trembles near these ruins... Use Light Pulse (F) or keep the Lantern lit (Q) to reveal hidden paths and expose shadow-cloaked foes.'
        },
        {
            id: 'ins_w1_3',
            x: 3680,
            y: 520,
            speaker: 'Shrine Inscription',
            tag: 'PUZZLE',
            text: 'Two Sun Pillars slumber above the Forgotten Shrine. Awaken both with Light Pulse (F) or Solbringer (E) to unseal the Guardian’s Grove.'
        }
    ];

    const enemies = [
        new Enemy('shadow_crawler', 980, 520, 860, 1140),
        new Enemy('shadow_crawler', 1380, 520, 1220, 1680),
        new Enemy('lost_soul', 1620, 420, 1460, 1780),
        new Enemy('forest_stalker', 2060, 470, 1860, 2280),
        new Enemy('dark_archer', 2980, 460, 2890, 3080),
        new Enemy('corrupted_knight', 3960, 490, 3820, 4220)
    ];

    const boss = new Boss(1, 5280, 440, 4590, 5560);

    const areas = [
        { name: 'The Silent Entrance', minX: 0, maxX: 1180 },
        { name: 'Whispering Trees', minX: 1180, maxX: 2340 },
        { name: 'The Broken Crossing', minX: 2340, maxX: 3580 },
        { name: 'Forgotten Shrine', minX: 3580, maxX: 4550 },
        { name: 'The Hollow Guardian', minX: 4550, maxX: 5600 }
    ];

    return {
        id: 1,
        name: 'World 1 – The Forgotten Woods',
        width: 5600,
        height: 720,
        spawn: { x: 100, y: 480 },
        bossTriggerX: 4680,
        musicTrack: 'world1',
        platforms,
        hazards,
        waterfalls,
        decor,
        shards,
        inscriptions,
        enemies,
        boss,
        areas
    };
}
