export class ParticleSystem {
    constructor() {
        this.particles = [];
    }

    spawn(x, y, count, options = {}) {
        const {
            color = '#f5b942',
            speedMin = 40,
            speedMax = 160,
            life = 0.5,
            size = 3,
            gravity = 220,
            spread = Math.PI * 2,
            angleOffset = 0
        } = options;

        for (let i = 0; i < count; i++) {
            const angle = angleOffset + (Math.random() - 0.5) * spread;
            const speed = speedMin + Math.random() * (speedMax - speedMin);
            this.particles.push({
                x,
                y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life,
                maxLife: life,
                size: size * (0.7 + Math.random() * 0.6),
                color,
                gravity
            });
        }
    }

    update(dt) {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.life -= dt;
            if (p.life <= 0) {
                this.particles.splice(i, 1);
                continue;
            }
            p.vy += p.gravity * dt;
            p.x += p.vx * dt;
            p.y += p.vy * dt;
        }
    }

    render(ctx, camera) {
        for (const p of this.particles) {
            const alpha = Math.max(0, p.life / p.maxLife);
            ctx.globalAlpha = alpha;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x - camera.x, p.y - camera.y, p.size, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.globalAlpha = 1;
    }
}
