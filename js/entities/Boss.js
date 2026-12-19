export const BOSS_CONFIGS = {
    1: {
        name: 'THE HOLLOW GUARDIAN',
        title: 'Corrupted Protector of the Woods',
        hp: 480,
        width: 78,
        height: 112,
        color: '#346a56',
        accent: '#a2ff8c'
    },
    2: {
        name: 'ASH-CROWNED WARDEN',
        title: 'Fallen Knight of the Citadel',
        hp: 640,
        width: 74,
        height: 114,
        color: '#4c324a',
        accent: '#ff964f'
    },
    3: {
        name: 'PRISM LEVIATHAN',
        title: 'Sovereign of the Crystal Depths',
        hp: 780,
        width: 92,
        height: 108,
        color: '#1b5073',
        accent: '#63f2ff'
    },
    4: {
        name: 'THE MOURNING SPECTER',
        title: 'Echo of the Silent Village',
        hp: 900,
        width: 72,
        height: 116,
        color: '#2e344d',
        accent: '#b4c2ff'
    },
    5: {
        name: 'VAELOR, ECLIPSE SOVEREIGN',
        title: 'Usurper of the Eternal Flame',
        hp: 1150,
        width: 88,
        height: 124,
        color: '#2a122e',
        accent: '#f5b942'
    }
};

export class Boss {
    constructor(worldId, x, y, arenaMinX, arenaMaxX) {
        const cfg = BOSS_CONFIGS[worldId] || BOSS_CONFIGS[1];
        this.id = `boss_w${worldId}`;
        this.worldId = worldId;
        this.name = cfg.name;
        this.title = cfg.title;
        this.x = x;
        this.y = y;
        this.width = cfg.width;
        this.height = cfg.height;
        this.hp = cfg.hp;
        this.maxHp = cfg.hp;
        this.color = cfg.color;
        this.accent = cfg.accent;

        this.arenaMinX = arenaMinX;
        this.arenaMaxX = arenaMaxX;
        this.active = false;
        this.phase = 1;
        this.facing = -1;
        this.vx = 0;
        this.vy = 0;
        this.onGround = false;

        this.state = 'idle'; // idle, chase, slam, barrage, dash, hurt, dead
        this.stateTimer = 0;
        this.actionCooldown = 1.6;
        this.exposedTimer = 0;
        this.dead = false;
        this.animTime = 0;
        this.projectiles = [];
    }

    expose(duration = 3.5) {
        this.exposedTimer = Math.max(this.exposedTimer, duration);
    }

    takeDamage(rawDamage, isIlluminated) {
        if (this.dead) return 0;
        const mult = (isIlluminated || this.exposedTimer > 0) ? 1.3 : 0.85;
        const dmg = Math.max(1, Math.round(rawDamage * mult));
        this.hp = Math.max(0, this.hp - dmg);

        if (this.hp <= this.maxHp * 0.5 && this.phase === 1) {
            this.phase = 2;
        }
        if (this.hp <= 0) {
            this.dead = true;
            this.state = 'dead';
            this.vx = 0;
        }
        return dmg;
    }

    update(dt, player, physics, collision, platforms, audio) {
        this.animTime += dt;
        if (this.exposedTimer > 0) this.exposedTimer = Math.max(0, this.exposedTimer - dt);

        for (let i = this.projectiles.length - 1; i >= 0; i--) {
            const p = this.projectiles[i];
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.life -= dt;
            if (p.life <= 0) this.projectiles.splice(i, 1);
        }

        if (this.dead || !this.active) return;

        const dx = (player.x + player.width / 2) - (this.x + this.width / 2);
        const speedMult = this.phase === 2 ? 1.35 : 1.0;

        if (this.stateTimer > 0) {
            this.stateTimer -= dt;
            if (this.state === 'dash') {
                // Keep dash velocity
            } else if (this.state === 'slam' && this.stateTimer < 0.15 && this.onGround) {
                // Shockwave projectiles on slam landing
                if (!this.slamFired) {
                    this.slamFired = true;
                    audio.playSfx('boss_attack');
                    this.projectiles.push(
                        { x: this.x + 10, y: this.y + this.height - 20, vx: -340 * speedMult, vy: 0, radius: 10, damage: 18, life: 1.8, color: this.accent },
                        { x: this.x + this.width - 10, y: this.y + this.height - 20, vx: 340 * speedMult, vy: 0, radius: 10, damage: 18, life: 1.8, color: this.accent }
                    );
                }
            }
            if (this.stateTimer <= 0) {
                this.state = 'chase';
                this.vx = 0;
                this.actionCooldown = this.phase === 2 ? 0.95 : 1.45;
            }
        } else {
            this.facing = dx >= 0 ? 1 : -1;
            this.vx = this.facing * 95 * speedMult;
            this.actionCooldown -= dt;

            if (this.actionCooldown <= 0) {
                const roll = Math.random();
                if (roll < 0.38) {
                    // Dash charge
                    this.state = 'dash';
                    this.stateTimer = 0.55;
                    this.vx = this.facing * 420 * speedMult;
                    audio.playSfx('boss_attack');
                } else if (roll < 0.72) {
                    // Jump slam shockwave
                    this.state = 'slam';
                    this.stateTimer = 0.8;
                    this.slamFired = false;
                    this.vy = -500;
                    this.vx = this.facing * 140;
                } else {
                    // Shadow/Crystal barrage
                    this.state = 'barrage';
                    this.stateTimer = 0.5;
                    this.vx = 0;
                    audio.playSfx('boss_attack');
                    const count = this.phase === 2 ? 5 : 3;
                    for (let i = 0; i < count; i++) {
                        const angle = (this.facing > 0 ? 0 : Math.PI) + (i - (count - 1) / 2) * 0.24;
                        this.projectiles.push({
                            x: this.x + this.width / 2,
                            y: this.y + this.height * 0.4,
                            vx: Math.cos(angle) * 320 * speedMult,
                            vy: Math.sin(angle) * 260 * speedMult,
                            radius: 8,
                            damage: 16,
                            life: 2.2,
                            color: this.accent
                        });
                    }
                }
            }
        }

        physics.applyGravity(this, dt);
        collision.resolveEntityPlatforms(this, platforms, dt, false);
        this.x = Math.max(this.arenaMinX, Math.min(this.arenaMaxX - this.width, this.x));
    }
}
