import { WEAPON_TIERS } from '../core/Constants.js';

export class CharacterRenderer {
    static drawPortrait(ctx) {
        ctx.clearRect(0, 0, 56, 56);
        ctx.fillStyle = '#0e1526';
        ctx.fillRect(0, 0, 56, 56);

        // Maroon scarf collar
        ctx.fillStyle = '#7c1e2e';
        ctx.beginPath();
        ctx.moveTo(8, 56);
        ctx.lineTo(18, 36);
        ctx.lineTo(38, 36);
        ctx.lineTo(48, 56);
        ctx.closePath();
        ctx.fill();

        // Neck & Face
        ctx.fillStyle = '#f2c9ad';
        ctx.fillRect(23, 30, 10, 10);
        ctx.beginPath();
        ctx.arc(28, 24, 12, 0, Math.PI * 2);
        ctx.fill();

        // Warm amber eyes
        ctx.fillStyle = '#e59a28';
        ctx.fillRect(22, 22, 4, 4);
        ctx.fillRect(31, 22, 4, 4);
        ctx.fillStyle = '#fff3c4';
        ctx.fillRect(23, 23, 1.5, 1.5);
        ctx.fillRect(32, 23, 1.5, 1.5);

        // Messy dark-brown hair
        ctx.fillStyle = '#2d1c16';
        ctx.beginPath();
        ctx.arc(28, 20, 13, Math.PI * 0.95, Math.PI * 2.05);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(15, 22);
        ctx.lineTo(22, 14);
        ctx.lineTo(26, 21);
        ctx.lineTo(31, 13);
        ctx.lineTo(35, 20);
        ctx.lineTo(42, 21);
        ctx.lineTo(38, 12);
        ctx.lineTo(18, 12);
        ctx.closePath();
        ctx.fill();
    }

    static drawAren(ctx, player, camera, time) {
        const cx = player.x + player.width / 2 - camera.x;
        const bottomY = player.y + player.height - camera.y;
        const anim = player.animState;
        const t = player.animTime;

        ctx.save();
        ctx.translate(cx, bottomY);
        ctx.scale(player.facing, 1);

        // Invincibility flicker
        if (player.invulnTimer > 0 && Math.floor(time * 18) % 2 === 0) {
            ctx.globalAlpha = 0.45;
        }

        // Death rotation
        if (anim === 'death') {
            const p = Math.min(1, t * 2);
            ctx.translate(0, -10);
            ctx.rotate(-p * Math.PI * 0.48);
        }

        // Pose offsets
        let bobY = 0;
        let lean = 0;
        let stride = 0;
        if (anim === 'idle') {
            bobY = Math.sin(time * 3.2) * 1.8;
        } else if (anim === 'walk') {
            bobY = Math.abs(Math.sin(time * 8)) * -3;
            stride = Math.sin(time * 8) * 8;
            lean = 0.06;
        } else if (anim === 'run') {
            bobY = Math.abs(Math.sin(time * 14)) * -4.5;
            stride = Math.sin(time * 14) * 13;
            lean = 0.16;
        } else if (anim === 'jump') {
            bobY = -2;
            stride = 6;
            lean = -0.05;
        } else if (anim === 'fall') {
            stride = -5;
            lean = 0.08;
        } else if (anim === 'land') {
            bobY = 5;
            lean = 0.12;
        } else if (anim === 'hurt') {
            lean = -0.25;
        } else if (anim === 'victory') {
            bobY = Math.sin(time * 4) * -3;
        }

        ctx.rotate(lean);
        ctx.translate(0, bobY);

        // Deep maroon flowing scarf
        const scarfWave = Math.sin(time * 7 + (anim === 'run' ? 2 : 0)) * (anim === 'run' ? 9 : 4);
        ctx.fillStyle = '#7c1e2e';
        ctx.beginPath();
        ctx.moveTo(-4, -44);
        ctx.quadraticCurveTo(-22, -42 + scarfWave, -34 - Math.abs(stride) * 0.4, -30 + scarfWave);
        ctx.lineTo(-26, -24 + scarfWave * 0.6);
        ctx.quadraticCurveTo(-15, -34, -2, -38);
        ctx.closePath();
        ctx.fill();

        // Legs & worn leather boots
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';
        ctx.strokeStyle = '#202433';
        // Back leg
        ctx.beginPath();
        ctx.moveTo(-3, -24);
        ctx.lineTo(-4 - stride, -5);
        ctx.stroke();
        // Front leg
        ctx.beginPath();
        ctx.moveTo(3, -24);
        ctx.lineTo(4 + stride, -5);
        ctx.stroke();

        // Boots
        ctx.fillStyle = '#4e3322';
        ctx.fillRect(-8 - stride, -8, 10, 8);
        ctx.fillRect(0 + stride, -8, 10, 8);

        // Dark charcoal hooded cloak & torso
        ctx.fillStyle = '#1f2533';
        ctx.beginPath();
        ctx.moveTo(-12, -20);
        ctx.lineTo(-9, -46);
        ctx.lineTo(10, -46);
        ctx.lineTo(12, -19);
        ctx.closePath();
        ctx.fill();

        // Eternal Flame chest emblem
        ctx.fillStyle = '#f5b942';
        ctx.beginPath();
        ctx.moveTo(4, -38);
        ctx.lineTo(7, -33);
        ctx.lineTo(4, -29);
        ctx.lineTo(1, -33);
        ctx.closePath();
        ctx.fill();

        // Ancient Golden Lantern at belt
        const lanternBob = anim === 'lantern' || anim === 'pulse' ? -12 : 0;
        const lanternX = anim === 'lantern' || anim === 'pulse' ? 16 : -7;
        const lanternY = -24 + lanternBob;
        if (player.lantern.active) {
            ctx.fillStyle = 'rgba(255, 225, 140, 0.38)';
            ctx.beginPath();
            ctx.arc(lanternX, lanternY + 4, 11, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.fillStyle = '#d49a2a';
        ctx.fillRect(lanternX - 3, lanternY, 6, 8);
        ctx.fillStyle = player.lantern.active ? '#fff3b0' : '#4a4e5a';
        ctx.fillRect(lanternX - 2, lanternY + 2, 4, 4);

        // Head & expressive face
        ctx.fillStyle = '#f2c9ad';
        ctx.beginPath();
        ctx.arc(2, -54, 9.5, 0, Math.PI * 2);
        ctx.fill();

        // Warm amber eye
        ctx.fillStyle = '#e59a28';
        ctx.fillRect(5, -56, 3.5, 3.5);
        ctx.fillStyle = '#fff5cf';
        ctx.fillRect(6.5, -55.5, 1.5, 1.5);

        // Messy dark-brown hair
        ctx.fillStyle = '#2d1c16';
        ctx.beginPath();
        ctx.arc(1, -56, 10, Math.PI * 0.8, Math.PI * 2.1);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-8, -56);
        ctx.lineTo(-12, -51);
        ctx.lineTo(-4, -52);
        ctx.lineTo(2, -67);
        ctx.lineTo(6, -59);
        ctx.lineTo(13, -57);
        ctx.lineTo(8, -63);
        ctx.closePath();
        ctx.fill();

        // Maroon scarf wrap around neck
        ctx.fillStyle = '#8b2234';
        ctx.fillRect(-8, -47, 19, 6);

        // Solbringer Katana & Arm
        CharacterRenderer._drawSolbringer(ctx, player, anim, time);

        // Light Shield aura if active
        if (player.combat.shieldTimer > 0) {
            ctx.strokeStyle = 'rgba(99, 242, 255, 0.85)';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(0, -34, 38, 0, Math.PI * 2);
            ctx.stroke();
        }

        ctx.restore();
    }

    static _drawSolbringer(ctx, player, anim, time) {
        const tier = WEAPON_TIERS[(player.weaponLevel || 1) - 1] || WEAPON_TIERS[0];
        const isAttacking = anim === 'attack' || anim === 'combo' || anim === 'special';
        const swingPhase = player.combat.attackProgress || 0;

        ctx.save();
        ctx.translate(6, -37);

        let angle = -0.35;
        if (anim === 'victory') {
            angle = -1.45;
        } else if (isAttacking) {
            if (player.combat.attackType === 'upward') {
                angle = 0.8 - swingPhase * 2.4;
            } else {
                angle = -1.3 + swingPhase * 2.5;
            }
        } else if (player.combat.charging) {
            angle = -1.8 + Math.sin(time * 24) * 0.08;
        }

        ctx.rotate(angle);

        // Worn leather glove hand
        ctx.fillStyle = '#4e3322';
        ctx.beginPath();
        ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
        ctx.fill();

        // Handle (black diamond wrapping) & golden pommel
        ctx.fillStyle = '#151821';
        ctx.fillRect(-10, -2, 12, 4);
        ctx.fillStyle = '#f5b942';
        ctx.fillRect(-12, -2.5, 3, 5);

        // Sun-shaped golden tsuba
        ctx.fillStyle = '#f5b942';
        ctx.beginPath();
        ctx.arc(3, 0, 4.5, 0, Math.PI * 2);
        ctx.fill();

        // Slightly curved dark-steel katana blade
        const bladeLen = 38 + tier.rangeBonus * 0.45;
        ctx.strokeStyle = '#3c465e';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(5, 0);
        ctx.quadraticCurveTo(5 + bladeLen * 0.55, -2.5, 5 + bladeLen, -1);
        ctx.stroke();

        // Golden flame / rune edge based on weapon tier
        ctx.strokeStyle = tier.level >= 3 ? '#fff0a8' : '#f5b942';
        ctx.lineWidth = 1 + tier.flameIntensity * 1.4;
        ctx.globalAlpha = 0.45 + tier.flameIntensity * 0.55;
        ctx.beginPath();
        ctx.moveTo(6, 0.5);
        ctx.quadraticCurveTo(5 + bladeLen * 0.55, -1.8, 5 + bladeLen, -0.6);
        ctx.stroke();
        ctx.globalAlpha = 1;

        // Slash Arc VFX during active attack
        if (isAttacking && swingPhase > 0.15 && swingPhase < 0.85) {
            ctx.strokeStyle = tier.level >= 3 ? 'rgba(255, 230, 130, 0.88)' : 'rgba(245, 185, 66, 0.72)';
            ctx.lineWidth = 4 + tier.level;
            ctx.beginPath();
            ctx.arc(0, 0, bladeLen + 8, -0.7, 0.7);
            ctx.stroke();
        }

        ctx.restore();
    }
}
