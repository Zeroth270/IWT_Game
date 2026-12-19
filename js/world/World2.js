import { Enemy } from '../entities/Enemy.js';
import { Boss } from '../entities/Boss.js';

export function createWorld2() {
    const platforms = [
        // Citadel Courtyard
        { x: 0, y: 560, width: 700, height: 180 },
        { x: 760, y: 500, width: 200, height: 22, oneWay: true },
        { x: 1020, y: 560, width: 650, height: 180 },
        { x: 1220, y: 410, width: 180, height: 20, oneWay: true },
        // Collapsed Royal Bridge
        { x: 1740, y: 520, width: 170, height: 200 },
        { x: 1990, y: 460, width: 160, height: 20, hidden: true, revealedTimer: 0 },
        { x: 2230, y: 520, width: 520, height: 220 },
        // Royal Chambers & Gate
        { x: 2820, y: 560, width: 920, height: 180 },
        { x: 3020, y: 420, width: 220, height: 20, oneWay: true },
        { id: 'w2_gate', x: 3660, y: 360, width: 36, height: 200, isGate: true, open: false },
        // Boss Arena
        { x: 3740, y: 560, width: 1060, height: 180 },
        { x: 3920, y: 420, width: 150, height: 18, oneWay: true },
        { x: 4420, y: 420, width: 150, height: 18, oneWay: true },
        { x: 4770, y: 0, width: 40, height: 720 }
    ];

    const hazards = [
        { x: 1920, y: 690, width: 300, height: 30, damage: 28 }
    ];

    const decor = [
        { type: 'checkpoint', id: 'cp_w2_1', x: 1600, y: 560, activated: false },
        { type: 'checkpoint', id: 'cp_w2_2', x: 3560, y: 560, activated: false },
        { type: 'switch', id: 'sw_w2_1', x: 3130, y: 420, activated: false, requiresPulse: true, targetGate: 'w2_gate' }
    ];

    const shards = [
        { id: 'w2_s1', x: 860, y: 455, value: 1, collected: false },
        { id: 'w2_s2', x: 1310, y: 365, value: 2, collected: false },
        { id: 'w2_s3', x: 2070, y: 415, value: 2, collected: false },
        { id: 'w2_s4', x: 2560, y: 475, value: 1, collected: false },
        { id: 'w2_s5', x: 3130, y: 375, value: 2, collected: false }
    ];

    const inscriptions = [
        {
            id: 'ins_w2_1',
            x: 240,
            y: 520,
            speaker: 'Royal Decree',
            tag: 'LORE',
            text: 'When the sun vanished, the King’s Knights marched into the ash to hold back the tide. None returned.'
        },
        {
            id: 'ins_w2_2',
            x: 2920,
            y: 520,
            speaker: 'Aren',
            tag: 'ABILITY',
            text: 'Light Dash (Shift / L) now courses through my cloak—dashing grants brief invincibility against blades and shadow fire!'
        }
    ];

    const enemies = [
        new Enemy('corrupted_knight', 600, 490, 450, 680),
        new Enemy('dark_archer', 1290, 350, 1230, 1380),
        new Enemy('corrupted_knight', 1450, 490, 1100, 1620),
        new Enemy('shadow_crawler', 2380, 480, 2260, 2680),
        new Enemy('dark_archer', 3300, 500, 3150, 3480)
    ];

    const boss = new Boss(2, 4480, 440, 3780, 4750);

    const areas = [
        { name: 'Outer Bastion', minX: 0, maxX: 1700 },
        { name: 'Collapsed Royal Bridge', minX: 1700, maxX: 2800 },
        { name: 'Royal Chambers', minX: 2800, maxX: 3740 },
        { name: 'Throne of Ash', minX: 3740, maxX: 4800 }
    ];

    return {
        id: 2,
        name: 'World 2 – The Fallen Kingdom',
        width: 4800,
        height: 720,
        spawn: { x: 100, y: 480 },
        bossTriggerX: 3860,
        musicTrack: 'world2',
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
