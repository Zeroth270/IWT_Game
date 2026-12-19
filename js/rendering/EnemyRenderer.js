export class EnemyRenderer {
    static drawEnemy(ctx, enemy, camera) {
        const x = enemy.x - camera.x;
        const y = enemy.y - camera.y;
        const cx = x + enemy.width / 2;
        const cy = y + enemy.height / 2;

        ctx.save();
        if (enemy.dead) {
            ctx.globalAlpha = Math.max(0, enemy.deathTimer / 0.5);
        }

        // Exposed / Lantern weakness ring
        if (enemy.exposedTimer > 0 && !enemy.dead) {
            ctx.strokeStyle = 'rgba(255, 225, 140, 0.75)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(cx, cy, Math.max(enemy.width, enemy.height) * 0.7, 0, Math.PI * 2);
            ctx.stroke();
        }

        ctx.translate(cx, cy);
        ctx.scale(enemy.facing, 1);

        const bob = Math.sin(enemy.animTime * 6) * 2.5;
        ctx.translate(0, bob);

        switch (enemy.type) {
            case 'lost_soul':
                ctx.fillStyle = enemy.exposedTimer > 0 ? '#74e8ff' : '#4a5780';
                ctx.beginPath();
                ctx.arc(0, -4, 14, Math.PI, 0);
                ctx.lineTo(14, 14);
                ctx.lineTo(5, 8);
                ctx.lineTo(0, 15);
                ctx.lineTo(-6, 8);
                ctx.lineTo(-14, 14);
                ctx.closePath();
                ctx.fill();
                ctx.fillStyle = '#ffe18c';
                ctx.fillRect(3, -6, 4, 4);
                break;

            case 'corrupted_knight':
            case 'abyss_guardian':
                ctx.fillStyle = enemy.type === 'abyss_guardian' ? '#2c1538' : '#262b3d';
                ctx.fillRect(-16, -28, 32, 56);
                // Helmet & horns
                ctx.fillStyle = '#404861';
                ctx.fillRect(-12, -36, 24, 16);
                ctx.fillStyle = enemy.type === 'abyss_guardian' ? '#f5b942' : '#ff4d6d';
                ctx.fillRect(3, -30, 6, 4);
                // Greatsword
                ctx.fillStyle = '#8b95ad';
                ctx.fillRect(14, -22, 6, 42);
                break;

            case 'dark_archer':
                ctx.fillStyle = '#20192b';
                ctx.fillRect(-11, -24, 22, 48);
                ctx.fillStyle = '#b86bff';
                ctx.fillRect(3, -18, 5, 4);
                // Bow
                ctx.strokeStyle = '#6f4e8f';
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.arc(10, -4, 16, -Math.PI * 0.45, Math.PI * 0.45);
                ctx.stroke();
                break;

            case 'crystal_beast':
                ctx.fillStyle = '#1b4965';
                ctx.fillRect(-24, -22, 48, 44);
                ctx.fillStyle = '#63f2ff';
                ctx.beginPath();
                ctx.moveTo(-12, -22);
                ctx.lineTo(0, -38);
                ctx.lineTo(14, -22);
                ctx.fill();
                ctx.fillStyle = '#fff';
                ctx.fillRect(10, -10, 6, 5);
                break;

            default: // shadow_crawler & forest_stalker
                ctx.fillStyle = enemy.type === 'forest_stalker' ? '#1c332b' : '#181a24';
                ctx.beginPath();
                ctx.ellipse(0, 2, enemy.width * 0.48, enemy.height * 0.42, 0, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = enemy.type === 'forest_stalker' ? '#66ffb2' : '#ff4d6d';
                ctx.fillRect(6, -4, 5, 4);
                break;
        }

        ctx.restore();

        // Health bar above injured enemy
        if (!enemy.dead && enemy.hp < enemy.maxHp) {
            const bw = 38;
            ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
            ctx.fillRect(cx - bw / 2, y - 12, bw, 5);
            ctx.fillStyle = '#e04f5f';
            ctx.fillRect(cx - bw / 2, y - 12, bw * (enemy.hp / enemy.maxHp), 5);
        }

        // Enemy projectiles
        for (const pr of enemy.projectiles) {
            ctx.fillStyle = pr.color;
            ctx.beginPath();
            ctx.arc(pr.x - camera.x, pr.y - camera.y, pr.radius, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    static drawBoss(ctx, boss, camera) {
        if (boss.dead) return;
        const x = boss.x - camera.x;
        const y = boss.y - camera.y;
        const cx = x + boss.width / 2;
        const cy = y + boss.height / 2;

        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(boss.facing, 1);

        const floatY = Math.sin(boss.animTime * 3) * 4;
        ctx.translate(0, floatY);

        // Aura in Phase 2
        if (boss.phase === 2) {
            ctx.fillStyle = 'rgba(235, 70, 90, 0.18)';
            ctx.beginPath();
            ctx.arc(0, 0, boss.width * 0.85, 0, Math.PI * 2);
            ctx.fill();
        }

        // Boss armored silhouette
        ctx.fillStyle = boss.color;
        ctx.fillRect(-boss.width / 2, -boss.height / 2 + 12, boss.width, boss.height - 12);

        // Crown / Horns
        ctx.fillStyle = boss.accent;
        ctx.beginPath();
        ctx.moveTo(-26, -boss.height / 2 + 14);
        ctx.lineTo(-16, -boss.height / 2 - 14);
        ctx.lineTo(0, -boss.height / 2 + 4);
        ctx.lineTo(16, -boss.height / 2 - 14);
        ctx.lineTo(26, -boss.height / 2 + 14);
        ctx.closePath();
        ctx.fill();

        // Glowing Core & Eyes
        ctx.fillStyle = boss.exposedTimer > 0 ? '#ffe18c' : boss.accent;
        ctx.fillRect(8, -boss.height / 2 + 24, 12, 6);
        ctx.beginPath();
        ctx.arc(0, -4, 11, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();

        // Boss projectiles
        for (const pr of boss.projectiles) {
            ctx.fillStyle = pr.color;
            ctx.beginPath();
            ctx.arc(pr.x - camera.x, pr.y - camera.y, pr.radius, 0, Math.PI * 2);
            ctx.fill();
        }
    }
}
