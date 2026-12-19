import { GAME_WIDTH, GAME_HEIGHT } from '../core/Constants.js';

export class LightingSystem {
    constructor() {
        this.pulseRadius = 0;
        this.pulseAlpha = 0;
        this.pulseX = 0;
        this.pulseY = 0;
        this.sunriseFlash = 0;
    }

    triggerPulse(x, y) {
        this.pulseX = x;
        this.pulseY = y;
        this.pulseRadius = 20;
        this.pulseAlpha = 1;
    }

    triggerSunrise() {
        this.sunriseFlash = 1.0;
    }

    update(dt) {
        if (this.pulseAlpha > 0) {
            this.pulseRadius += 720 * dt;
            this.pulseAlpha = Math.max(0, this.pulseAlpha - dt * 1.6);
        }
        if (this.sunriseFlash > 0) {
            this.sunriseFlash = Math.max(0, this.sunriseFlash - dt * 0.9);
        }
    }

    render(ctx, player, camera, lantern) {
        const px = player.x + player.width / 2 - camera.x;
        const py = player.y + player.height * 0.45 - camera.y;

        // Ambient darkness vignette based on lantern state & energy
        const energyRatio = lantern.energy / lantern.maxEnergy;
        const baseRadius = lantern.active ? 190 + energyRatio * 170 : 105;
        const darknessAlpha = lantern.active ? 0.52 - energyRatio * 0.16 : 0.72;

        const vig = ctx.createRadialGradient(px, py, baseRadius * 0.25, px, py, baseRadius * 1.9);
        vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
        vig.addColorStop(0.55, `rgba(6, 10, 20, ${darknessAlpha * 0.55})`);
        vig.addColorStop(1, `rgba(4, 6, 14, ${darknessAlpha})`);
        ctx.fillStyle = vig;
        ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

        // Warm golden Solheart glow around Aren
        if (lantern.active && lantern.energy > 0) {
            const warm = ctx.createRadialGradient(px, py, 8, px, py, baseRadius);
            warm.addColorStop(0, 'rgba(255, 225, 140, 0.22)');
            warm.addColorStop(0.5, 'rgba(245, 185, 66, 0.08)');
            warm.addColorStop(1, 'rgba(245, 185, 66, 0)');
            ctx.fillStyle = warm;
            ctx.beginPath();
            ctx.arc(px, py, baseRadius, 0, Math.PI * 2);
            ctx.fill();
        }

        // Light Pulse shockwave
        if (this.pulseAlpha > 0) {
            const sx = this.pulseX - camera.x;
            const sy = this.pulseY - camera.y;
            ctx.save();
            ctx.strokeStyle = `rgba(255, 225, 140, ${this.pulseAlpha})`;
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.arc(sx, sy, this.pulseRadius, 0, Math.PI * 2);
            ctx.stroke();

            ctx.fillStyle = `rgba(245, 185, 66, ${this.pulseAlpha * 0.15})`;
            ctx.beginPath();
            ctx.arc(sx, sy, this.pulseRadius, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }

        // Eternal Sunrise flash
        if (this.sunriseFlash > 0) {
            ctx.fillStyle = `rgba(255, 232, 165, ${this.sunriseFlash * 0.65})`;
            ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
        }
    }
}
