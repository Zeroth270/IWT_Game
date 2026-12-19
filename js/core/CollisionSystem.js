export class CollisionSystem {
    static overlaps(a, b) {
        return (
            a.x < b.x + b.width &&
            a.x + a.width > b.x &&
            a.y < b.y + b.height &&
            a.y + a.height > b.y
        );
    }

    static resolveEntityPlatforms(entity, platforms, dt, lanternRevealed = false) {
        const activePlatforms = platforms.filter((p) => !p.hidden || lanternRevealed || p.revealedTimer > 0);

        // Horizontal pass
        entity.x += entity.vx * dt;
        for (const p of activePlatforms) {
            if (p.oneWay || p.open) continue;
            if (this.overlaps(entity, p)) {
                if (entity.vx > 0) {
                    entity.x = p.x - entity.width;
                    entity.vx = 0;
                } else if (entity.vx < 0) {
                    entity.x = p.x + p.width;
                    entity.vx = 0;
                }
            }
        }

        // Vertical pass
        const prevBottom = entity.y + entity.height;
        entity.y += entity.vy * dt;
        const wasOnGround = entity.onGround;
        entity.onGround = false;

        for (const p of activePlatforms) {
            if (p.open) continue;
            if (p.oneWay) {
                if (entity.vy >= 0 && prevBottom <= p.y + 8 && this.overlaps(entity, p)) {
                    entity.y = p.y - entity.height;
                    entity.vy = 0;
                    entity.onGround = true;
                }
                continue;
            }

            if (this.overlaps(entity, p)) {
                if (entity.vy > 0) {
                    entity.y = p.y - entity.height;
                    entity.vy = 0;
                    entity.onGround = true;
                } else if (entity.vy < 0) {
                    entity.y = p.y + p.height;
                    entity.vy = 0;
                }
            }
        }

        return { landed: !wasOnGround && entity.onGround };
    }
}
