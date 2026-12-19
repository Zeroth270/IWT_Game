import { WEAPON_TIERS } from '../core/Constants.js';

export class CombatManager {
    constructor(player) {
        this.player = player;
        this.attackTimer = 0;
        this.attackDuration = 0.24;
        this.attackCooldown = 0;
        this.attackType = 'horizontal';
        this.attackProgress = 0;
        this.comboStep = 0;
        this.comboWindow = 0;
        this.charging = false;
        this.chargeTime = 0;
        this.hitIds = new Set();

        // Special abilities state
        this.shieldTimer = 0;
        this.specialCooldown = 0;
        this.projectiles = []; // For Light Wave & Eternal Sunrise beams
    }

    getMaxCombo() {
        return this.player.weaponLevel >= 2 ? 5 : 3;
    }

    startAttack({ isUpHeld = false, isDashing = false, charged = false } = {}) {
        if (this.attackCooldown > 0 || this.attackTimer > 0) return false;

        this.hitIds.clear();
        if (charged) {
            this.attackType = 'charged';
            this.attackDuration = 0.36;
            this.attackCooldown = 0.22;
        } else if (isDashing) {
            this.attackType = 'dash_slash';
            this.attackDuration = 0.24;
            this.attackCooldown = 0.16;
        } else if (isUpHeld) {
            this.attackType = 'upward';
            this.attackDuration = 0.25;
            this.attackCooldown = 0.14;
        } else {
            this.comboStep = this.comboWindow > 0 ? (this.comboStep % this.getMaxCombo()) + 1 : 1;
            this.attackType = this.comboStep >= 3 ? 'combo' : 'horizontal';
            this.attackDuration = 0.22;
            this.attackCooldown = 0.08;
            this.comboWindow = 0.55;
        }

        this.attackTimer = this.attackDuration;
        this.attackProgress = 0;
        return true;
    }

    triggerSpecial(abilityName) {
        if (this.specialCooldown > 0) return false;
        if (this.player.lantern.energy < 24) return false;

        if (abilityName === 'light_shield') {
            this.player.lantern.energy -= 24;
            this.shieldTimer = 4.0;
            this.specialCooldown = 7.0;
            return 'light_shield';
        }
        if (abilityName === 'light_wave') {
            this.player.lantern.energy -= 26;
            this.specialCooldown = 3.5;
            this.projectiles.push({
                x: this.player.x + (this.player.facing > 0 ? this.player.width : -24),
                y: this.player.y + 12,
                vx: this.player.facing * 560,
                width: 34,
                height: 44,
                damage: this.getBaseDamage() * 1.4,
                life: 1.3,
                color: '#63f2ff',
                hitIds: new Set()
            });
            return 'light_wave';
        }
        if (abilityName === 'eternal_sunrise') {
            this.player.lantern.energy -= 40;
            this.specialCooldown = 8.0;
            this.attackType = 'special';
            this.attackDuration = 0.45;
            this.attackTimer = 0.45;
            this.hitIds.clear();
            return 'eternal_sunrise';
        }
        return false;
    }

    getBaseDamage() {
        const tier = WEAPON_TIERS[(this.player.weaponLevel || 1) - 1] || WEAPON_TIERS[0];
        let mult = 1.0;
        if (this.attackType === 'combo') mult = 1.25 + this.comboStep * 0.1;
        if (this.attackType === 'charged') mult = 1.9;
        if (this.attackType === 'dash_slash') mult = 1.45;
        if (this.attackType === 'special') mult = 2.8;
        return Math.round(tier.damage * mult);
    }

    getActiveHitbox() {
        if (this.attackTimer <= 0) return null;
        const tier = WEAPON_TIERS[(this.player.weaponLevel || 1) - 1] || WEAPON_TIERS[0];
        const reach = (this.attackType === 'special' ? 170 : 58) + tier.rangeBonus;

        if (this.attackType === 'special') {
            return {
                x: this.player.x + this.player.width / 2 - reach,
                y: this.player.y - 40,
                width: reach * 2,
                height: this.player.height + 60
            };
        }

        if (this.attackType === 'upward') {
            return {
                x: this.player.x - 10,
                y: this.player.y - 36,
                width: this.player.width + 26,
                height: 56
            };
        }

        return {
            x: this.player.facing > 0 ? this.player.x + this.player.width - 6 : this.player.x - reach + 6,
            y: this.player.y + 4,
            width: reach,
            height: this.player.height - 6
        };
    }

    update(dt) {
        if (this.attackTimer > 0) {
            this.attackTimer = Math.max(0, this.attackTimer - dt);
            this.attackProgress = 1 - this.attackTimer / this.attackDuration;
        } else {
            this.attackProgress = 0;
        }

        if (this.attackCooldown > 0) this.attackCooldown = Math.max(0, this.attackCooldown - dt);
        if (this.comboWindow > 0) this.comboWindow = Math.max(0, this.comboWindow - dt);
        if (this.shieldTimer > 0) this.shieldTimer = Math.max(0, this.shieldTimer - dt);
        if (this.specialCooldown > 0) this.specialCooldown = Math.max(0, this.specialCooldown - dt);

        for (let i = this.projectiles.length - 1; i >= 0; i--) {
            const proj = this.projectiles[i];
            proj.x += proj.vx * dt;
            proj.life -= dt;
            if (proj.life <= 0) this.projectiles.splice(i, 1);
        }
    }
}
