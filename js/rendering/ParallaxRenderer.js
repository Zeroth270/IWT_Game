import { GAME_WIDTH, GAME_HEIGHT } from '../core/Constants.js';

const WORLD_PALETTES = {
    1: { // Forgotten Woods
        skyTop: '#060c18',
        skyBottom: '#112236',
        moonColor: '#cfe6ff',
        farMountain: '#0d1a2a',
        midForest: '#091421',
        nearFoliage: '#060e18',
        groundTop: '#1d3632',
        groundBody: '#0d181a',
        accentGlow: '#4cd9c8',
        fogColor: 'rgba(130, 185, 200, 0.08)'
    },
    2: { // Fallen Kingdom
        skyTop: '#0c0814',
        skyBottom: '#231628',
        moonColor: '#f0d8c8',
        farMountain: '#191022',
        midForest: '#130b1a',
        nearFoliage: '#0b0710',
        groundTop: '#362b3d',
        groundBody: '#16111c',
        accentGlow: '#f5b942',
        fogColor: 'rgba(180, 120, 140, 0.08)'
    },
    3: { // Crystal Depths
        skyTop: '#040914',
        skyBottom: '#0c1f35',
        moonColor: '#8ceeff',
        farMountain: '#08182a',
        midForest: '#061222',
        nearFoliage: '#040b16',
        groundTop: '#1c3e52',
        groundBody: '#091724',
        accentGlow: '#63f2ff',
        fogColor: 'rgba(80, 220, 255, 0.07)'
    },
    4: { // Silent Village
        skyTop: '#090b12',
        skyBottom: '#1a1f2e',
        moonColor: '#d9dff0',
        farMountain: '#131722',
        midForest: '#0d1019',
        nearFoliage: '#080a10',
        groundTop: '#2e3242',
        groundBody: '#12151f',
        accentGlow: '#a8b8ff',
        fogColor: 'rgba(190, 200, 225, 0.11)'
    },
    5: { // Eternal Abyss
        skyTop: '#07040e',
        skyBottom: '#220f24',
        moonColor: '#ffe08c',
        farMountain: '#180a1f',
        midForest: '#110617',
        nearFoliage: '#09030d',
        groundTop: '#3e2442',
        groundBody: '#160b1a',
        accentGlow: '#f5b942',
        fogColor: 'rgba(245, 185, 66, 0.07)'
    }
};

export class ParallaxRenderer {
    constructor() {
        this.time = 0;
        this.ambientMotes = Array.from({ length: 42 }, (_, i) => ({
            x: (i * 197) % 1600,
            y: (i * 113) % GAME_HEIGHT,
            size: 1.5 + (i % 3),
            speed: 12 + (i % 5) * 6,
            phase: i * 0.7
        }));
    }

    update(dt) {
        this.time += dt;
    }

    // Layers 1-4: Sky, Moon, Distant Mountains, Mid Structures/Woods, Near Vegetation
    renderBackground(ctx, worldId, cameraX) {
        const pal = WORLD_PALETTES[worldId] || WORLD_PALETTES[1];

        // Layer 1: Sky & Moon (0.05x)
        const skyGrad = ctx.createLinearGradient(0, 0, 0, GAME_HEIGHT);
        skyGrad.addColorStop(0, pal.skyTop);
        skyGrad.addColorStop(1, pal.skyBottom);
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

        // Stars
        ctx.fillStyle = 'rgba(235, 245, 255, 0.45)';
        for (let i = 0; i < 36; i++) {
            const sx = ((i * 211 - cameraX * 0.03) % GAME_WIDTH + GAME_WIDTH) % GAME_WIDTH;
            const sy = (i * 79) % 340;
            const twinkle = 0.4 + 0.6 * Math.sin(this.time * 1.5 + i);
            ctx.globalAlpha = twinkle * 0.6;
            ctx.fillRect(sx, sy, 2, 2);
        }
        ctx.globalAlpha = 1;

        // Moon / Celestial Orb
        const moonX = 960 - cameraX * 0.03;
        const moonY = 130;
        const moonGlow = ctx.createRadialGradient(moonX, moonY, 18, moonX, moonY, 150);
        moonGlow.addColorStop(0, pal.moonColor);
        moonGlow.addColorStop(0.35, 'rgba(200, 225, 255, 0.22)');
        moonGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = moonGlow;
        ctx.beginPath();
        ctx.arc(moonX, moonY, 150, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = pal.moonColor;
        ctx.beginPath();
        ctx.arc(moonX, moonY, 44, 0, Math.PI * 2);
        ctx.fill();

        // Layer 2: Distant Mountains & Silhouettes (0.16x)
        this._drawRidge(ctx, cameraX * 0.16, 420, 140, 280, pal.farMountain);

        // Layer 3: Midground Forest / Castle Ruins / Caverns (0.35x)
        this._drawMidStructures(ctx, worldId, cameraX * 0.35, pal);

        // Layer 4: Near Trees / Pillars (0.6x)
        this._drawNearSilhouettes(ctx, worldId, cameraX * 0.6, pal);
    }

    _drawRidge(ctx, offset, baseY, amp, step, color) {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(0, GAME_HEIGHT);
        const start = Math.floor(offset / step) * step;
        for (let x = start - step; x <= offset + GAME_WIDTH + step; x += step) {
            const screenX = x - offset;
            const h = Math.sin(x * 0.004) * amp * 0.6 + Math.cos(x * 0.011) * amp * 0.4;
            ctx.lineTo(screenX, baseY - Math.abs(h));
        }
        ctx.lineTo(GAME_WIDTH, GAME_HEIGHT);
        ctx.closePath();
        ctx.fill();
    }

    _drawMidStructures(ctx, worldId, offset, pal) {
        ctx.fillStyle = pal.midForest;
        const spacing = 220;
        const first = Math.floor(offset / spacing) * spacing;

        for (let wx = first - spacing; wx < offset + GAME_WIDTH + spacing; wx += spacing) {
            const sx = wx - offset;
            if (worldId === 1) {
                // Giant ancient trees + distant sanctuary arch
                ctx.fillRect(sx + 40, 180, 42, 540);
                ctx.beginPath();
                ctx.arc(sx + 61, 185, 85, 0, Math.PI * 2);
                ctx.fill();
            } else if (worldId === 2 || worldId === 4) {
                // Broken castle towers & abandoned houses
                const h = 210 + (Math.abs(wx) % 120);
                ctx.fillRect(sx + 30, GAME_HEIGHT - h, 88, h);
                ctx.fillRect(sx + 24, GAME_HEIGHT - h - 18, 22, 18);
                ctx.fillRect(sx + 62, GAME_HEIGHT - h - 18, 22, 18);
                ctx.fillRect(sx + 100, GAME_HEIGHT - h - 18, 22, 18);
            } else if (worldId === 3) {
                // Giant crystal spires
                ctx.beginPath();
                ctx.moveTo(sx + 20, GAME_HEIGHT);
                ctx.lineTo(sx + 65, 220);
                ctx.lineTo(sx + 110, GAME_HEIGHT);
                ctx.closePath();
                ctx.fill();
            } else {
                // Floating abyssal monoliths
                const floatY = Math.sin(this.time + wx * 0.01) * 14;
                ctx.fillRect(sx + 40, 190 + floatY, 60, 240);
            }
        }
    }

    _drawNearSilhouettes(ctx, worldId, offset, pal) {
        ctx.fillStyle = pal.nearFoliage;
        const spacing = 340;
        const first = Math.floor(offset / spacing) * spacing;
        for (let wx = first - spacing; wx < offset + GAME_WIDTH + spacing; wx += spacing) {
            const sx = wx - offset;
            const sway = Math.sin(this.time * 1.3 + wx * 0.02) * 8;
            ctx.fillRect(sx + 90, 260, 24, 460);
            ctx.beginPath();
            ctx.moveTo(sx + 102, 310);
            ctx.quadraticCurveTo(sx + 160 + sway, 260, sx + 210 + sway, 290);
            ctx.lineTo(sx + 102, 330);
            ctx.fill();
        }
    }

    // Layer 5: World platforms, shrines, waterfalls, glowing mushrooms, inscriptions
    renderWorldGeometry(ctx, world, camera, lanternRevealed) {
        const pal = WORLD_PALETTES[world.id] || WORLD_PALETTES[1];

        // Waterfalls
        if (world.waterfalls) {
            for (const wf of world.waterfalls) {
                const wx = wf.x - camera.x;
                const wy = wf.y - camera.y;
                const grad = ctx.createLinearGradient(wx, wy, wx, wy + wf.height);
                grad.addColorStop(0, 'rgba(110, 210, 240, 0.45)');
                grad.addColorStop(1, 'rgba(60, 150, 195, 0.15)');
                ctx.fillStyle = grad;
                ctx.fillRect(wx, wy, wf.width, wf.height);

                ctx.fillStyle = 'rgba(220, 250, 255, 0.5)';
                const streakY = ((this.time * 180) % wf.height);
                ctx.fillRect(wx + 6, wy + streakY, 4, 24);
                ctx.fillRect(wx + wf.width - 12, wy + ((streakY + 60) % wf.height), 4, 28);
            }
        }

        // Platforms
        for (const p of world.platforms) {
            if (p.open) continue;
            const isRevealed = !p.hidden || lanternRevealed || p.revealedTimer > 0;
            if (!isRevealed) {
                // Faint shimmer outline so observant players notice something is there
                ctx.strokeStyle = 'rgba(245, 185, 66, 0.14)';
                ctx.setLineDash([5, 5]);
                ctx.strokeRect(p.x - camera.x, p.y - camera.y, p.width, p.height);
                ctx.setLineDash([]);
                continue;
            }

            const px = p.x - camera.x;
            const py = p.y - camera.y;
            if (px + p.width < -50 || px > GAME_WIDTH + 50) continue;

            if (p.hidden) {
                ctx.fillStyle = 'rgba(245, 185, 66, 0.28)';
                ctx.fillRect(px, py, p.width, p.height);
                ctx.strokeStyle = '#ffe18c';
                ctx.lineWidth = 2;
                ctx.strokeRect(px, py, p.width, p.height);
                ctx.lineWidth = 1;
            } else if (p.isGate) {
                ctx.fillStyle = '#251c2e';
                ctx.fillRect(px, py, p.width, p.height);
                ctx.strokeStyle = '#f5b942';
                ctx.strokeRect(px + 2, py + 2, p.width - 4, p.height - 4);
            } else {
                ctx.fillStyle = pal.groundBody;
                ctx.fillRect(px, py, p.width, p.height);
                ctx.fillStyle = pal.groundTop;
                ctx.fillRect(px, py, p.width, Math.min(10, p.height));

                // Swaying grass blades on ground
                if (!p.oneWay && p.width >= 120) {
                    ctx.strokeStyle = pal.accentGlow;
                    ctx.globalAlpha = 0.45;
                    for (let gx = 10; gx < p.width - 10; gx += 26) {
                        const sway = Math.sin(this.time * 2.2 + gx * 0.1) * 3;
                        ctx.beginPath();
                        ctx.moveTo(px + gx, py);
                        ctx.lineTo(px + gx + sway, py - 8);
                        ctx.stroke();
                    }
                    ctx.globalAlpha = 1;
                }
            }
        }

        // Hazards (thorns / dark spikes / abyssal pools)
        if (world.hazards) {
            for (const h of world.hazards) {
                const hx = h.x - camera.x;
                const hy = h.y - camera.y;
                ctx.fillStyle = '#8f1d35';
                const teeth = Math.max(2, Math.floor(h.width / 16));
                const tw = h.width / teeth;
                for (let i = 0; i < teeth; i++) {
                    ctx.beginPath();
                    ctx.moveTo(hx + i * tw, hy + h.height);
                    ctx.lineTo(hx + i * tw + tw / 2, hy);
                    ctx.lineTo(hx + (i + 1) * tw, hy + h.height);
                    ctx.closePath();
                    ctx.fill();
                }
            }
        }

        // Glowing Mushrooms / Crystal Flora
        if (world.decor) {
            for (const d of world.decor) {
                const dx = d.x - camera.x;
                const dy = d.y - camera.y;
                if (dx < -40 || dx > GAME_WIDTH + 40) continue;

                if (d.type === 'mushroom' || d.type === 'crystal') {
                    ctx.fillStyle = pal.accentGlow;
                    ctx.globalAlpha = 0.25 + 0.15 * Math.sin(this.time * 3 + d.x);
                    ctx.beginPath();
                    ctx.arc(dx, dy - 8, 18, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.globalAlpha = 1;

                    ctx.fillStyle = '#c9f7ff';
                    ctx.fillRect(dx - 2, dy - 10, 4, 10);
                    ctx.fillStyle = pal.accentGlow;
                    ctx.beginPath();
                    ctx.arc(dx, dy - 11, 9, Math.PI, 0);
                    ctx.fill();
                } else if (d.type === 'shrine' || d.type === 'checkpoint') {
                    const active = d.activated;
                    ctx.fillStyle = '#242b3d';
                    ctx.fillRect(dx - 16, dy - 56, 32, 56);
                    ctx.fillRect(dx - 22, dy - 64, 44, 10);
                    ctx.fillStyle = active ? '#ffe18c' : '#56627a';
                    ctx.beginPath();
                    ctx.arc(dx, dy - 38, 8, 0, Math.PI * 2);
                    ctx.fill();
                } else if (d.type === 'pillar' || d.type === 'switch') {
                    ctx.fillStyle = d.activated ? '#f5b942' : '#2d374c';
                    ctx.fillRect(dx - 10, dy - 40, 20, 40);
                    ctx.strokeStyle = '#ffe18c';
                    ctx.strokeRect(dx - 10, dy - 40, 20, 40);
                }
            }
        }
    }

    // Layer 6: Foreground drifting fog, fireflies, falling leaves
    renderForeground(ctx, worldId, cameraX) {
        const pal = WORLD_PALETTES[worldId] || WORLD_PALETTES[1];

        // Drifting fog band
        ctx.fillStyle = pal.fogColor;
        for (let i = 0; i < 4; i++) {
            const fx = ((i * 420 - cameraX * 1.15 - this.time * 22) % (GAME_WIDTH + 400) + GAME_WIDTH + 400) % (GAME_WIDTH + 400) - 200;
            ctx.beginPath();
            ctx.ellipse(fx, GAME_HEIGHT - 80, 260, 75, 0, 0, Math.PI * 2);
            ctx.fill();
        }

        // Fireflies / Floating Embers
        for (const m of this.ambientMotes) {
            const mx = ((m.x - cameraX * 1.1 + Math.sin(this.time + m.phase) * 28) % GAME_WIDTH + GAME_WIDTH) % GAME_WIDTH;
            const my = ((m.y - this.time * m.speed * 0.35) % GAME_HEIGHT + GAME_HEIGHT) % GAME_HEIGHT;
            const alpha = 0.35 + 0.55 * Math.sin(this.time * 2.5 + m.phase);
            ctx.fillStyle = worldId === 2 || worldId === 5 ? `rgba(245, 185, 66, ${alpha})` : `rgba(110, 240, 220, ${alpha})`;
            ctx.beginPath();
            ctx.arc(mx, my, m.size, 0, Math.PI * 2);
            ctx.fill();
        }
    }
}
