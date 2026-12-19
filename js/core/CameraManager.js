import { GAME_WIDTH, GAME_HEIGHT } from './Constants.js';

export class CameraManager {
    constructor() {
        this.x = 0;
        this.y = 0;
        this.bounds = { width: 4800, height: 720 };
        this.shakeTime = 0;
        this.shakeIntensity = 0;
        this.lookAheadX = 0;
    }

    setBounds(width, height) {
        this.bounds.width = Math.max(GAME_WIDTH, width);
        this.bounds.height = Math.max(GAME_HEIGHT, height);
    }

    snapTo(target) {
        this.x = target.x + target.width / 2 - GAME_WIDTH / 2;
        this.y = target.y + target.height / 2 - GAME_HEIGHT * 0.58;
        this._clamp();
    }

    shake(intensity = 6, duration = 0.22) {
        this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
        this.shakeTime = Math.max(this.shakeTime, duration);
    }

    update(target, dt) {
        const desiredLook = (target.facing || 1) * 90;
        this.lookAheadX += (desiredLook - this.lookAheadX) * Math.min(1, dt * 4);

        const targetX = target.x + target.width / 2 - GAME_WIDTH / 2 + this.lookAheadX;
        const targetY = target.y + target.height / 2 - GAME_HEIGHT * 0.58;

        const smoothX = 1 - Math.exp(-8 * dt);
        const smoothY = 1 - Math.exp(-6 * dt);

        this.x += (targetX - this.x) * smoothX;
        this.y += (targetY - this.y) * smoothY;

        this._clamp();

        if (this.shakeTime > 0) {
            this.shakeTime = Math.max(0, this.shakeTime - dt);
            if (this.shakeTime === 0) this.shakeIntensity = 0;
        }
    }

    _clamp() {
        this.x = Math.max(0, Math.min(this.bounds.width - GAME_WIDTH, this.x));
        this.y = Math.max(0, Math.min(this.bounds.height - GAME_HEIGHT, this.y));
    }

    getRenderOffset() {
        if (this.shakeTime <= 0) {
            return { x: Math.round(this.x), y: Math.round(this.y) };
        }
        const ox = (Math.random() * 2 - 1) * this.shakeIntensity;
        const oy = (Math.random() * 2 - 1) * this.shakeIntensity;
        return { x: Math.round(this.x + ox), y: Math.round(this.y + oy) };
    }
}
