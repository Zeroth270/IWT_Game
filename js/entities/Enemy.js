export const ENEMY_ARCHETYPES = {
    shadow_crawler: {
        name: 'Shadow Crawler',
        width: 36,
        height: 30,
        hp: 38,
        speed: 85,
        damage: 12,
        range: 42,
        aggroRange: 280,
        xp: 20,
        score: 100,
        flying: false,
        shadowShielded: false
    },
    lost_soul: {
        name: 'Lost Soul',
        width: 30,
        height: 34,
        hp: 32,
        speed: 95,
        damage: 14,
        range: 36,
        aggroRange: 340,
        xp: 25,
        score: 125,
        flying: true,
        shadowShielded: true // Must be illuminated by Lantern or Pulse for full damage
    },
    corrupted_knight: {
        name: 'Corrupted Knight',
        width: 40,
        height: 62,
        hp: 85,
        speed: 75,
        damage: 20,
        range: 56,
        aggroRange: 300,
        xp: 45,
        score: 220,
        flying: false,
        shadowShielded: false
    },
    dark_archer: {
        name: 'Dark Archer',
        width: 32,
        height: 54,
        hp: 46,
        speed: 65,
        damage: 15,
        range: 340,
        aggroRange: 420,
        xp: 35,
        score: 180,
        flying: false,
        ranged: true
    },
    forest_stalker: {
        name: 'Forest Stalker',
        width: 42,
        height: 40,
        hp: 58,
        speed: 175,
        damage: 18,
        range: 48,
        aggroRange: 360,
        xp: 40,
        score: 200,
        flying: false,
        shadowShielded: true
    },
    crystal_beast: {
        name: 'Crystal Beast',
        width: 54,
        height: 56,
        hp: 120,
        speed: 60,
        damage: 24,
        range: 62,
        aggroRange: 290,
        xp: 60,
        score: 300,
        flying: false,
        shadowShielded: false
    },
    abyss_guardian: {
        name: 'Abyss Guardian',
        width: 46,
        height: 66,
        hp: 140,
        speed: 90,
        damage: 26,
        range: 68,
        aggroRange: 380,
        xp: 80,
        score: 400,
        flying: false,
        shadowShielded: true
    }
};

let enemyUid = 1;

export class Enemy {
    constructor(type, x, y, patrolMinX = x - 110, patrolMaxX = x + 110) {
        const cfg = ENEMY_ARCHETYPES[type] || ENEMY_ARCHETYPES.shadow_crawler;
        this.id = `enemy_${enemyUid++}`;
        this.type = type;
        this.name = cfg.name;
        this.x = x;
        this.y = y;
        this.baseY = y;
        this.width = cfg.width;
        this.height = cfg.height;
        this.hp = cfg.hp;
        this.maxHp = cfg.hp;
        this.speed = cfg.speed;
        this.damage = cfg.damage;
        this.range = cfg.range;
        this.aggroRange = cfg.aggroRange;
        this.xp = cfg.xp;
        this.score = cfg.score;
        this.flying = !!cfg.flying;
        this.ranged = !!cfg.ranged;
        this.shadowShielded = !!cfg.shadowShielded;

        this.patrolMinX = patrolMinX;
        this.patrolMaxX = patrolMaxX;
        this.vx = 0;
        this.vy = 0;
        this.facing = 1;
        this.onGround = false;

        this.state = 'idle'; // idle, move, attack, hurt, dead
        this.stateTimer = 0;
        this.attackCooldown = 0;
        this.exposedTimer = 0;
        this.stunTimer = 0;
        this.dead = false;
        this.deathTimer = 0;
        this.animTime = Math.random() * 5;
        this.projectiles = [];
    }

    expose(duration = 3.0) {
        this.exposedTimer = Math.max(this.exposedTimer, duration);
    }

    stun(duration = 1.2) {
        this.stunTimer = Math.max(this.stunTimer, duration);
        this.expose(duration + 2.0);
    }

    takeDamage(rawDamage, knockDir, isIlluminated) {
        if (this.dead) return { killed: false, actualDamage: 0 };

        const exposed = isIlluminated || this.exposedTimer > 0;
        let mult = 1.0;
        if (this.shadowShielded && !exposed) {
            mult = 0.35; // Resistant until revealed by Solheart Lantern
        } else if (exposed) {
            mult = 1.35; // Solbringer deals bonus damage to exposed enemies
        }

        const actualDamage = Math.max(1, Math.round(rawDamage * mult));
        this.hp = Math.max(0, this.hp - actualDamage);
        this.vx = knockDir * 160;
        if (!this.flying) this.vy = -120;
        this.state = 'hurt';
        this.stateTimer = 0.22;

        if (this.hp <= 0) {
            this.dead = true;
            this.state = 'dead';
            this.deathTimer = 0.5;
            return { killed: true, actualDamage };
        }
        return { killed: false, actualDamage };
    }

    update(dt, player, physics, collision, platforms) {
        this.animTime += dt;
        if (this.exposedTimer > 0) this.exposedTimer = Math.max(0, this.exposedTimer - dt);
        if (this.attackCooldown > 0) this.attackCooldown = Math.max(0, this.attackCooldown - dt);

        // Update enemy projectiles
        for (let i = this.projectiles.length - 1; i >= 0; i--) {
            const pr = this.projectiles[i];
            pr.x += pr.vx * dt;
            pr.y += pr.vy * dt;
            pr.life -= dt;
            if (pr.life <= 0) this.projectiles.splice(i, 1);
        }

        if (this.dead) {
            this.deathTimer -= dt;
            return;
        }

        if (this.stunTimer > 0) {
            this.stunTimer -= dt;
            this.vx *= 0.85;
            this.state = 'hurt';
            return;
        }

        if (this.stateTimer > 0) {
            this.stateTimer -= dt;
            if (this.stateTimer <= 0 && this.state === 'hurt') {
                this.state = 'idle';
            }
        }

        const dx = (player.x + player.width / 2) - (this.x + this.width / 2);
        const dy = (player.y + player.height / 2) - (this.y + this.height / 2);
        const dist = Math.hypot(dx, dy);

        if (this.state !== 'hurt') {
            if (dist <= this.range && this.attackCooldown <= 0 && !player.dead) {
                this.facing = dx >= 0 ? 1 : -1;
                this.state = 'attack';
                this.stateTimer = 0.38;
                this.attackCooldown = this.ranged ? 1.8 : 1.25;
                this.vx = 0;

                if (this.ranged) {
                    const norm = Math.max(1, dist);
                    this.projectiles.push({
                        x: this.x + this.width / 2,
                        y: this.y + this.height * 0.4,
                        vx: (dx / norm) * 340,
                        vy: (dy / norm) * 340,
                        radius: 6,
                        damage: this.damage,
                        life: 2.0,
                        color: '#b86bff'
                    });
                }
            } else if (dist <= this.aggroRange && !player.dead) {
                this.facing = dx >= 0 ? 1 : -1;
                if (this.ranged && dist < 170) {
                    this.vx = -this.facing * this.speed * 0.7;
                } else if (Math.abs(dx) > this.range * 0.75) {
                    this.vx = this.facing * this.speed;
                } else {
                    this.vx = 0;
                }
                this.state = Math.abs(this.vx) > 5 ? 'move' : 'idle';
            } else {
                // Patrol
                if (this.x <= this.patrolMinX) this.facing = 1;
                if (this.x >= this.patrolMaxX) this.facing = -1;
                this.vx = this.facing * this.speed * 0.55;
                this.state = 'move';
            }
        }

        if (this.flying) {
            this.x += this.vx * dt;
            const targetY = dist <= this.aggroRange ? player.y : this.baseY + Math.sin(this.animTime * 2.5) * 18;
            this.y += (targetY - this.y) * Math.min(1, dt * 2.2);
        } else {
            physics.applyGravity(this, dt);
            collision.resolveEntityPlatforms(this, platforms, dt, false);
        }
    }
}
