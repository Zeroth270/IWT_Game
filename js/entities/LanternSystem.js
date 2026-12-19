export class LanternSystem {
    constructor() {
        this.active = true;
        this.energy = 100;
        this.maxEnergy = 100;
        this.level = 1;
        this.drainRate = 2.6; // per second while active
        this.passiveRegen = 1.2; // per second when off
        this.pulseCooldown = 0;
        this.pulseCost = 18;
        this.revealRadius = 210;
    }

    upgrade() {
        this.level += 1;
        this.maxEnergy = 100 + (this.level - 1) * 30;
        this.energy = this.maxEnergy;
        this.drainRate = Math.max(1.2, 2.6 - (this.level - 1) * 0.35);
        this.revealRadius = 210 + (this.level - 1) * 40;
    }

    toggle() {
        if (!this.active && this.energy <= 2) return false;
        this.active = !this.active;
        return true;
    }

    restore(amount) {
        this.energy = Math.min(this.maxEnergy, this.energy + amount);
    }

    canPulse() {
        return this.pulseCooldown <= 0 && this.energy >= this.pulseCost;
    }

    triggerPulse() {
        if (!this.canPulse()) return false;
        this.energy -= this.pulseCost;
        this.pulseCooldown = 1.8;
        return true;
    }

    update(dt) {
        if (this.pulseCooldown > 0) {
            this.pulseCooldown = Math.max(0, this.pulseCooldown - dt);
        }
        if (this.active) {
            this.energy = Math.max(0, this.energy - this.drainRate * dt);
            if (this.energy <= 0) {
                this.active = false;
            }
        } else {
            this.energy = Math.min(this.maxEnergy, this.energy + this.passiveRegen * dt);
        }
    }

    isPointIlluminated(x, y, player) {
        if (!this.active || this.energy <= 0) return false;
        const dx = x - (player.x + player.width / 2);
        const dy = y - (player.y + player.height / 2);
        return Math.hypot(dx, dy) <= this.revealRadius;
    }
}
