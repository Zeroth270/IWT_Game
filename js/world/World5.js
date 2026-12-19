import { Enemy } from '../entities/Enemy.js';
import { Boss } from '../entities/Boss.js';

export function createWorld5() {
    const platforms = [
        { x: 0, y: 560, width: 620, height: 180 },
        { x: 700, y: 490, width: 180, height: 22, oneWay: true },
        { x: 960, y: 430, width: 180, height: 22, hidden: true, revealedTimer: 0 },
        { x: 1220, y: 500, width: 220, height: 22, oneWay: true },
        { x: 1520, y: 560, width: 780, height: 180 },
        { x: 1800, y: 420, width: 220, height: 20, oneWay: true },
        { id: 'w5_gate', x: 2220, y: 360, width: 36, height: 200, isGate: true, open: false },
        // Final Eternal Flame Sanctuary
        { x: 2300, y: 560, width: 1300, height: 180 },
        { x: 2540, y: 420, width: 180, height: 18, oneWay: true },
        { x: 3140, y: 420, width: 180, height: 18, oneWay: true },
        { x: 3570, y: 0, width: 40, height: 720 }
    ];

    const hazards = [
        { x: 630, y: 690, width: 880, height: 30, damage: 34 }
    ];

    const decor = [
        { type: 'checkpoint', id: 'cp_w5_1', x: 1580, y: 560, activated: false },
        { type: 'checkpoint', id: 'cp_w5_2', x: 2140, y: 560, activated: false },
        { type: 'switch', id: 'sw_w5_1', x: 1910, y: 420, activated: false, requiresPulse: true, targetGate: 'w5_gate' }
    ];

    const shards = [
        { id: 'w5_s1', x: 790, y: 445, value: 2, collected: false },
        { id: 'w5_s2', x: 1050, y: 385, value: 2, collected: false },
        { id: 'w5_s3', x: 1910, y: 375, value: 3, collected: false }
    ];

    const inscriptions = [
        {
            id: 'ins_w5_1',
            x: 240,
            y: 520,
            speaker: 'Eternal Flame',
            tag: 'FINAL CHAPTER',
            text: 'Beyond the floating ruins waits Vaelor, who shattered the sun to rule the night. Awaken Eternal Sunrise (K / X) and restore the dawn!'
        }
    ];

    const enemies = [
        new Enemy('abyss_guardian', 460, 490, 320, 580),
        new Enemy('lost_soul', 1080, 350, 920, 1280),
        new Enemy('abyss_guardian', 1760, 490, 1580, 2060)
    ];

    const boss = new Boss(5, 3240, 430, 2340, 3550);

    const areas = [
        { name: 'Floating Ruins', minX: 0, maxX: 1520 },
        { name: 'Celestial Causeway', minX: 1520, maxX: 2300 },
        { name: 'Sanctuary of the Eternal Flame', minX: 2300, maxX: 3600 }
    ];

    return {
        id: 5,
        name: 'World 5 – The Eternal Abyss',
        width: 3600,
        height: 720,
        spawn: { x: 100, y: 480 },
        bossTriggerX: 2440,
        musicTrack: 'world5',
        platforms,
        hazards,
        waterfalls: [],
        decor,
        shards,
        inscriptions,
        enemies,
        boss,
        areas
    };
}
