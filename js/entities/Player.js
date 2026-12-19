import { PHYSICS } from '../core/Constants.js';
import { LanternSystem } from './LanternSystem.js';
import { CombatManager } from './CombatManager.js';

export class Player {
    constructor(x = 120, y = 460) {
        this.x = x;
        this.y = y;
        this.width = 30;
        this.height = 60;
        this.vx = 0;
        this.vy = 0;
        this.facing = 1;

        this.hp = 100;
        this.maxHp = 100;
        this.weaponLevel = 1;
        this.unlockedAbilities = ['pulse'];
        this.activeSpecial = null;

        this.onGround = false;
        this.coyoteTimer = 0;
        this.jumpBufferTimer = 0;
        this.dashTimer = 0;
        this.dashCooldown = 0;
        this.invulnTimer = 0;
        this.landTimer = 0;
        this.lanternAnimTimer = 0;
        this.victoryTimer = 0;
        this.stepTimer = 0;

        this.animState = 'idle';
        this.animTime = 0;
        this.dead = false;

        this.checkpoint = { x, y };
        this.lantern = new LanternSystem();
        this.combat = new CombatManager(this);
    }

    setCheckpoint(x, y) {
        this.checkpoint = { x, y };
    }

    respawn() {
        this.x = this.checkpoint.x;
        this.y = this.checkpoint.y;
        this.vx = 0;
        this.vy = 0;
        this.hp = this.maxHp;
        this.lantern.energy = this.lantern.maxEnergy;
        this.lantern.active = true;
        this.dead = false;
        this.invulnTimer = 1.2;
        this.animState = 'idle';
    }

    takeDamage(amount, knockDir = -1) {
        if (this.dead || this.invulnTimer > 0) return false;
        if (this.combat.shieldTimer > 0) {
            // Light Shield absorbs hit
            this.combat.shieldTimer = 0;
            this.invulnTimer = 0.6;
            return 'blocked';
        }

        this.hp = Math.max(0, this.hp - amount);
        this.invulnTimer = 0.95;
        this.vx = knockDir * 240;
        this.vy = -260;

        if (this.hp <= 0) {
            this.dead = true;
            this.animState = 'death';
            this.animTime = 0;
        } else {
            this.animState = 'hurt';
            this.animTime = 0;
        }
        return true;
    }

    heal(amount) {
        this.hp = Math.min(this.maxHp, this.hp + amount);
    }

    update(dt, input, physics, audio, particles, lighting) {
        this.animTime += dt;
        this.lantern.update(dt);
        this.combat.update(dt);

        if (this.invulnTimer > 0) this.invulnTimer = Math.max(0, this.invulnTimer - dt);
        if (this.dashCooldown > 0) this.dashCooldown = Math.max(0, this.dashCooldown - dt);
        if (this.landTimer > 0) this.landTimer = Math.max(0, this.landTimer - dt);
        if (this.lanternAnimTimer > 0) this.lanternAnimTimer = Math.max(0, this.lanternAnimTimer - dt);

        if (this.dead) {
            physics.applyGravity(this, dt);
            return;
        }

        if (this.victoryTimer > 0) {
            this.victoryTimer = Math.max(0, this.victoryTimer - dt);
            this.animState = 'victory';
            this.vx = 0;
            return;
        }

        const moveDir = input.getMoveX();
        if (moveDir !== 0 && this.dashTimer <= 0) {
            this.facing = moveDir;
        }

        // Dash / Light Dash
        if (input.isDashPressed() && this.dashCooldown <= 0 && this.dashTimer <= 0) {
            const hasLightDash = this.unlockedAbilities.includes('light_dash');
            this.dashTimer = PHYSICS.DASH_DURATION;
            this.dashCooldown = hasLightDash ? PHYSICS.DASH_COOLDOWN * 0.78 : PHYSICS.DASH_COOLDOWN;
            this.vx = this.facing * PHYSICS.DASH_SPEED;
            this.vy = 0;
            if (hasLightDash) this.invulnTimer = Math.max(this.invulnTimer, 0.2);
            particles.spawn(this.x + this.width / 2, this.y + this.height / 2, 10, {
                color: hasLightDash ? '#ffe18c' : '#8da2c8',
                speedMin: 30,
                speedMax: 110,
                life: 0.3,
                gravity: 0
            });
        }

        if (this.dashTimer > 0) {
            this.dashTimer = Math.max(0, this.dashTimer - dt);
            if (input.isAttackPressed()) {
                if (this.combat.startAttack({ isDashing: true })) {
                    audio.playSfx('slash');
                }
            }
        } else {
            physics.applyHorizontal(this, moveDir, PHYSICS.MAX_RUN_SPEED, dt);
            physics.applyGravity(this, dt);
        }

        // Coyote & jump buffering
        if (this.onGround) {
            this.coyoteTimer = PHYSICS.COYOTE_TIME;
        } else {
            this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
        }

        if (input.isJumpPressed()) {
            this.jumpBufferTimer = PHYSICS.JUMP_BUFFER;
        } else {
            this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);
        }

        if (this.jumpBufferTimer > 0 && this.coyoteTimer > 0) {
            this.vy = PHYSICS.JUMP_FORCE;
            this.onGround = false;
            this.coyoteTimer = 0;
            this.jumpBufferTimer = 0;
            audio.playSfx('jump');
        }

        // Variable jump height
        if (!input.isJumpHeld() && this.vy < -180) {
            this.vy *= Math.pow(PHYSICS.JUMP_CUT_MULTIPLIER, dt * 12);
        }

        // Lantern Toggle & Light Pulse
        if (input.isLanternTogglePressed()) {
            if (this.lantern.toggle()) {
                this.lanternAnimTimer = 0.25;
                audio.playSfx('lantern');
            }
        }

        if (input.isPulsePressed()) {
            if (this.lantern.triggerPulse()) {
                this.lanternAnimTimer = 0.35;
                lighting.triggerPulse(this.x + this.width / 2, this.y + this.height / 2);
                audio.playSfx('pulse');
                return 'pulse';
            }
        }

        // Charged & Standard Solbringer Attacks
        if (input.attackHoldTime > 0.35) {
            this.combat.charging = true;
        }
        if (input.isAttackReleased() && this.combat.charging) {
            this.combat.charging = false;
            if (this.combat.startAttack({ charged: true })) {
                audio.playSfx('slash');
            }
        } else if (input.isAttackPressed()) {
            if (this.combat.startAttack({ isUpHeld: input.isUpHeld() })) {
                audio.playSfx('slash');
            }
        }

        // Special Abilities (Light Shield / Light Wave / Eternal Sunrise)
        if (input.isSpecialPressed()) {
            const ability = this._pickBestSpecial();
            if (ability) {
                const res = this.combat.triggerSpecial(ability);
                if (res === 'eternal_sunrise') {
                    lighting.triggerSunrise();
                    audio.playSfx('pulse');
                } else if (res) {
                    audio.playSfx('lantern');
                }
            }
        }

        // Footstep SFX
        if (this.onGround && Math.abs(this.vx) > 90) {
            this.stepTimer -= dt;
            if (this.stepTimer <= 0) {
                this.stepTimer = 0.28;
                audio.playSfx('step');
            }
        }

        this._updateAnimState();
        return null;
    }

    _pickBestSpecial() {
        if (this.activeSpecial && this.unlockedAbilities.includes(this.activeSpecial)) {
            return this.activeSpecial;
        }
        if (this.unlockedAbilities.includes('eternal_sunrise')) return 'eternal_sunrise';
        if (this.unlockedAbilities.includes('light_wave')) return 'light_wave';
        if (this.unlockedAbilities.includes('light_shield')) return 'light_shield';
        return null;
    }

    _updateAnimState() {
        if (this.dead) {
            this.animState = 'death';
        } else if (this.invulnTimer > 0.75) {
            this.animState = 'hurt';
        } else if (this.combat.attackTimer > 0) {
            if (this.combat.attackType === 'special') this.animState = 'special';
            else if (this.combat.attackType === 'combo') this.animState = 'combo';
            else this.animState = 'attack';
        } else if (this.lanternAnimTimer > 0) {
            this.animState = this.lantern.pulseCooldown > 1.4 ? 'pulse' : 'lantern';
        } else if (!this.onGround) {
            this.animState = this.vy < 0 ? 'jump' : 'fall';
        } else if (this.landTimer > 0) {
            this.animState = 'land';
        } else if (Math.abs(this.vx) > 220) {
            this.animState = 'run';
        } else if (Math.abs(this.vx) > 25) {
            this.animState = 'walk';
        } else {
            this.animState = 'idle';
        }
    }
}
