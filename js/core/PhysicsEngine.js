import { PHYSICS } from './Constants.js';

export class PhysicsEngine {
    applyHorizontal(entity, moveDir, maxSpeed, dt) {
        const accel = entity.onGround ? PHYSICS.MOVE_ACCEL : PHYSICS.AIR_ACCEL;
        const decel = entity.onGround ? PHYSICS.MOVE_DECEL : PHYSICS.AIR_DECEL;

        if (moveDir !== 0) {
            entity.vx += moveDir * accel * dt;
            if (Math.abs(entity.vx) > maxSpeed) {
                entity.vx = Math.sign(entity.vx) * maxSpeed;
            }
        } else {
            const drop = decel * dt;
            if (Math.abs(entity.vx) <= drop) {
                entity.vx = 0;
            } else {
                entity.vx -= Math.sign(entity.vx) * drop;
            }
        }
    }

    applyGravity(entity, dt, gravityScale = 1) {
        entity.vy += PHYSICS.GRAVITY * gravityScale * dt;
        if (entity.vy > PHYSICS.MAX_FALL_SPEED) {
            entity.vy = PHYSICS.MAX_FALL_SPEED;
        }
    }
}
