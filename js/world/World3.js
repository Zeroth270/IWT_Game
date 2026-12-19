import { Enemy } from '../entities/Enemy.js';
import { Boss } from '../entities/Boss.js';

export function createWorld3() {
    const platforms = [
        { x: 0, y: 560, width: 640, height: 180 },
        { x: 700, y: 490, width: 180, height: 20, oneWay: true },
        { x: 940, y: 420, width: 180, height: 20, hidden: true, revealedTimer: 0 },
        { x: 1180, y: 540, width: 680, height: 200 },
        { x: 1420, y: 400, width: 200, height: 20, oneWay: true },
        // Underground Lake Crossing
        { x: 1940, y: 520, width: 180, height: 22, oneWay: true },
        { x: 2200, y: 470, width: 180, height: 22, oneWay: true },
        { x: 2460, y: 540, width: 820, height: 200 },
        { x: 2740, y: 400, width: 220, height: 20, oneWay: true },
        { id: 'w3_gate', x: 3200, y: 340, width: 36, height: 200, isGate: true, open: false },
        // Crystal Cavern Boss Arena
        { x: 3280, y: 560, width: 1120, height: 180 },
        { x: 3480, y: 420, width: 160, height: 18, oneWay: true },
        { x: 3980, y: 420, width: 160, height: 18, oneWay: true },
        { x: 4370, y: 0, width: 40, height: 720 }
    ];

    const hazards = [
        { x: 1870, y: 690, width: 580, height: 30, damage: 30 }
    ];

    const waterfalls = [
        { x: 1960, y: 80, width: 90, height: 640 },
        { x: 2300, y: 80, width: 70, height: 640 }
    ];

    const decor = [
        { type: 'crystal', x: 300, y: 560 },
        { type: 'crystal', x: 1320, y: 540 },
        { type: 'crystal', x: 2600, y: 540 },
        { type: 'checkpoint', id: 'cp_w3_1', x: 1240, y: 540, activated: false },
        { type: 'checkpoint', id: 'cp_w3_2', x: 3100, y: 540, activated: false },
        { type: 'switch', id: 'sw_w3_1', x: 1520, y: 400, activated: false, requiresPulse: true, targetGate: 'w3_gate' },
        { type: 'switch', id: 'sw_w3_2', x: 2850, y: 400, activated: false, requiresPulse: true, targetGate: 'w3_gate' }
    ];

    const shards = [
        { id: 'w3_s1', x: 790, y: 445, value: 1, collected: false },
        { id: 'w3_s2', x: 1030, y: 375, value: 2, collected: false },
        { id: 'w3_s3', x: 1520, y: 355, value: 2, collected: false },
        { id: 'w3_s4', x: 2290, y: 425, value: 2, collected: false },
        { id: 'w3_s5', x: 2850, y: 355, value: 2, collected: false }
    ];

    const inscriptions = [
        {
            id: 'ins_w3_1',
            x: 220,
            y: 520,
            speaker: 'Miner’s Echo',
            tag: 'MEMORY',
            text: 'These crystals once sang when touched by sunlight. Activate both Resonance Switches with Light Pulse to unseal the Leviathan’s Vault.'
        }
    ];

    const enemies = [
        new Enemy('crystal_beast', 520, 490, 360, 620),
        new Enemy('lost_soul', 1020, 340, 880, 1180),
        new Enemy('crystal_beast', 1580, 470, 1320, 1800),
        new Enemy('dark_archer', 2650, 470, 2520, 2900),
        new Enemy('crystal_beast', 2920, 470, 2700, 3120)
    ];

    const boss = new Boss(3, 4050, 440, 3320, 4350);

    const areas = [
        { name: 'Luminescent Tunnels', minX: 0, maxX: 1860 },
        { name: 'Subterranean Lake', minX: 1860, maxX: 2460 },
        { name: 'Resonance Chamber', minX: 2460, maxX: 3280 },
        { name: 'Lair of the Prism Leviathan', minX: 3280, maxX: 4400 }
    ];

    return {
        id: 3,
        name: 'World 3 – The Crystal Depths',
        width: 4400,
        height: 720,
        spawn: { x: 100, y: 480 },
        bossTriggerX: 3400,
        musicTrack: 'world3',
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
