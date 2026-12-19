import { GAME_WIDTH, GAME_HEIGHT, WORLD_META } from './Constants.js';
import { InputManager } from './InputManager.js';
import { CameraManager } from './CameraManager.js';
import { PhysicsEngine } from './PhysicsEngine.js';
import { CollisionSystem } from './CollisionSystem.js';
import { AudioManager } from './AudioManager.js';
import { ParallaxRenderer } from '../rendering/ParallaxRenderer.js';
import { LightingSystem } from '../rendering/LightingSystem.js';
import { ParticleSystem } from '../rendering/ParticleSystem.js';
import { CharacterRenderer } from '../rendering/CharacterRenderer.js';
import { EnemyRenderer } from '../rendering/EnemyRenderer.js';
import { Player } from '../entities/Player.js';
import { WorldManager } from '../world/WorldManager.js';
import { ProgressionManager } from '../systems/ProgressionManager.js';
import { ApiClient } from '../systems/ApiClient.js';
import { SaveSystem } from '../systems/SaveSystem.js';
import { DialogueSystem } from '../systems/DialogueSystem.js';
import { UIManager } from '../ui/UIManager.js';

export class GameEngine {
    constructor() {
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d');

        this.input = new InputManager();
        this.camera = new CameraManager();
        this.physics = new PhysicsEngine();
        this.audio = new AudioManager();
        this.parallax = new ParallaxRenderer();
        this.lighting = new LightingSystem();
        this.particles = new ParticleSystem();
        this.worldManager = new WorldManager();
        this.progression = new ProgressionManager();
        this.api = new ApiClient();
        this.saveSystem = new SaveSystem(this.api);
        this.dialogue = new DialogueSystem();
        this.ui = new UIManager(this);

        this.player = new Player();
        this.state = 'loading'; // loading, menu, playing, paused, gameover, complete
        this.lastTime = 0;
        this.elapsedTime = 0;
        this.runStartTime = 0;
        this.nearestInteractable = null;
    }

    async init() {
        this.ui.setLoadingProgress(35, 'Checking sanctuary session...');
        await this.api.checkSession();
        this.ui.setLoadingProgress(80, 'Preparing Solbringer & Solheart...');
        this.ui.refreshAuthStatus();

        setTimeout(() => {
            this.ui.setLoadingProgress(100, 'Ready.');
            this.state = 'menu';
            this.ui.showScreen('menu');
            this.audio.playMusic('menu');
            requestAnimationFrame((ts) => this.loop(ts));
        }, 350);
    }

    async syncAfterLogin() {
        await this.saveSystem.loadGame(this.progression);
        this.ui.refreshAuthStatus();
    }

    startNewGame() {
        this.progression.reset();
        this.startWorld(1);
        this.unlockAchievement('first_spark');
        this.dialogue.start([
            {
                speaker: 'Narration',
                tag: 'PROLOGUE',
                text: 'Long ago, the Eternal Flame kept the world in dawn. When it vanished, darkness swallowed the five kingdoms...'
            },
            {
                speaker: 'Aren',
                tag: 'THE LAST LIGHT',
                text: 'This lantern holds the final spark. With Solbringer in hand, I will bring back the sun.'
            }
        ]);
    }

    async continueGame() {
        const saved = await this.saveSystem.loadGame(this.progression);
        const worldId = saved?.current_world || this.progression.currentWorld || 1;
        this.startWorld(worldId, saved);
    }

    startWorld(worldId, savedData = null) {
        const world = this.worldManager.loadWorld(worldId);
        this.progression.currentWorld = worldId;
        this.runStartTime = performance.now();

        const spawnX = savedData && savedData.current_world === worldId ? savedData.checkpoint_x : world.spawn.x;
        const spawnY = savedData && savedData.current_world === worldId ? savedData.checkpoint_y : world.spawn.y;

        this.player = new Player(spawnX, spawnY);
        this.player.maxHp = 100 + (this.progression.playerLevel - 1) * 15;
        this.player.hp = this.player.maxHp;
        this.player.weaponLevel = this.progression.weaponLevel;
        this.player.unlockedAbilities = [...this.progression.unlockedAbilities];
        for (let i = 1; i < this.progression.lanternLevel; i++) {
            this.player.lantern.upgrade();
        }

        // Mark already-collected shards
        for (const s of world.shards) {
            if (this.progression.collectedShardIds.has(s.id)) {
                s.collected = true;
            }
        }

        this.camera.setBounds(world.width, world.height);
        this.camera.snapTo(this.player);
        this.state = 'playing';
        this.ui.hideAllModals();
        this.ui.showScreen('hud');
        this.audio.playMusic(world.musicTrack);
    }

    togglePause() {
        if (this.state === 'playing') this.pause();
        else if (this.state === 'paused') this.resume();
    }

    pause() {
        this.state = 'paused';
        this.ui.showModal('screen-pause');
    }

    resume() {
        this.ui.hideAllModals();
        this.state = 'playing';
    }

    returnToMenu() {
        this.ui.hideAllModals();
        this.state = 'menu';
        this.ui.showScreen('menu');
        this.ui.refreshAuthStatus();
        this.audio.playMusic('menu');
    }

    unlockAchievement(id) {
        if (this.progression.unlockAchievement(id)) {
            this.ui.showToast(`Achievement Unlocked: ${id.replace(/_/g, ' ').toUpperCase()}`);
            this.api.unlockAchievement(id).catch(() => {});
        }
    }

    loop(timestamp) {
        const dt = Math.min(0.05, (timestamp - this.lastTime) / 1000 || 0.016);
        this.lastTime = timestamp;
        this.elapsedTime += dt;

        this.input.update(dt);

        if (this.state === 'menu') {
            this.parallax.update(dt);
            this.parallax.renderBackground(this.ctx, 1, this.elapsedTime * 22);
            this.parallax.renderForeground(this.ctx, 1, this.elapsedTime * 22);
        } else if (this.state === 'playing') {
            this._updatePlaying(dt);
            this._renderPlaying();
        }

        this.input.endFrame();
        requestAnimationFrame((ts) => this.loop(ts));
    }

    _updatePlaying(dt) {
        if (this.input.isPausePressed()) {
            this.pause();
            return;
        }
        if (this.input.wasPressed('KeyU')) {
            this.pause();
            this.ui.renderUpgrades();
            this.ui.showModal('screen-upgrades');
            return;
        }

        if (this.dialogue.active) {
            if (this.input.wasPressed('Space') || this.input.isInteractPressed() || this.input.wasPressed('Enter')) {
                this.dialogue.advance();
            }
            return;
        }

        const world = this.worldManager.currentWorld;
        this.parallax.update(dt);
        this.lighting.update(dt);
        this.particles.update(dt);

        // Player update
        const action = this.player.update(dt, this.input, this.physics, this.audio, this.particles, this.lighting);
        if (action === 'pulse') {
            this._handleLightPulse(world);
        }

        // Hidden platform timers & lantern proximity reveal
        for (const p of world.platforms) {
            if (p.revealedTimer > 0) p.revealedTimer = Math.max(0, p.revealedTimer - dt);
        }

        const lanternLit = this.player.lantern.active && this.player.lantern.energy > 0;
        const { landed } = CollisionSystem.resolveEntityPlatforms(this.player, world.platforms, dt, lanternLit);
        if (landed) {
            this.player.landTimer = 0.09;
            this.audio.playSfx('land');
        }

        // Keep player inside world bounds
        this.player.x = Math.max(0, Math.min(world.width - this.player.width, this.player.x));
        if (this.player.y > world.height + 80) {
            this.player.takeDamage(999, 0);
        }

        // Hazard checks
        for (const h of world.hazards || []) {
            if (CollisionSystem.overlaps(this.player, h)) {
                const res = this.player.takeDamage(h.damage, -this.player.facing);
                if (res === true) {
                    this.audio.playSfx('damage');
                    this.camera.shake(6, 0.2);
                }
            }
        }

        // Shards collection
        for (const s of world.shards) {
            if (s.collected) continue;
            const box = { x: s.x - 14, y: s.y - 14, width: 28, height: 28 };
            if (CollisionSystem.overlaps(this.player, box)) {
                s.collected = true;
                this.progression.collectShard(s.id, s.value);
                this.player.lantern.restore(28 * s.value);
                this.audio.playSfx('shard');
                this.particles.spawn(s.x, s.y, 14, { color: '#ffe18c', gravity: -40 });
                if (this.progression.totalShardsCollected >= 25) {
                    this.unlockAchievement('shard_seeker');
                }
            }
        }

        // Checkpoints & Switches & Inscriptions
        this._handleWorldInteractions(world);

        // Enemies update & combat
        this._updateEnemiesAndCombat(world, dt);

        // Boss trigger & update
        this._updateBoss(world, dt);

        // Camera
        this.camera.update(this.player, dt);

        // Game Over check
        if (this.player.dead && this.player.animTime > 0.85) {
            this.state = 'gameover';
            this.ui.showModal('screen-gameover');
        }

        // HUD
        const areaName = this.worldManager.getAreaName(this.player.x);
        this.ui.updateHUD(this.player, this.progression, world, areaName);
    }

    _handleLightPulse(world) {
        const px = this.player.x + this.player.width / 2;
        const py = this.player.y + this.player.height / 2;
        const pulseRange = 290;

        // Reveal hidden platforms
        for (const p of world.platforms) {
            if (p.hidden && Math.hypot(p.x + p.width / 2 - px, p.y - py) < pulseRange + 120) {
                p.revealedTimer = 6.0;
            }
        }

        // Activate nearby puzzle switches
        for (const d of world.decor || []) {
            if (d.type === 'switch' && !d.activated && Math.hypot(d.x - px, d.y - py) < pulseRange) {
                this._activateSwitch(world, d);
            }
        }

        // Expose & stun enemies
        for (const e of world.enemies) {
            if (!e.dead && Math.hypot(e.x - px, e.y - py) < pulseRange) {
                e.stun(1.4);
            }
        }
        if (world.boss && world.boss.active && !world.boss.dead && Math.hypot(world.boss.x - px, world.boss.y - py) < pulseRange + 60) {
            world.boss.expose(4.0);
        }
    }

    _activateSwitch(world, sw) {
        sw.activated = true;
        this.audio.playSfx('door');
        this.particles.spawn(sw.x, sw.y - 20, 18, { color: '#ffe18c' });
        const allForGate = (world.decor || []).filter((d) => d.type === 'switch' && d.targetGate === sw.targetGate);
        if (allForGate.every((s) => s.activated)) {
            const gate = world.platforms.find((p) => p.id === sw.targetGate);
            if (gate) {
                gate.open = true;
                this.ui.showToast('Sanctuary Gate Unsealed!');
                this.camera.shake(5, 0.25);
            }
        } else {
            this.ui.showToast('Sun Pillar Awakened!');
        }
    }

    _handleWorldInteractions(world) {
        const px = this.player.x + this.player.width / 2;
        const py = this.player.y + this.player.height / 2;
        let prompt = null;
        this.nearestInteractable = null;

        for (const d of world.decor || []) {
            if (d.type === 'checkpoint' && !d.activated && Math.hypot(d.x - px, d.y - 30 - py) < 52) {
                d.activated = true;
                this.player.setCheckpoint(d.x - 15, d.y - 62);
                this.player.heal(35);
                this.player.lantern.restore(50);
                this.audio.playSfx('lantern');
                this.ui.showToast('Checkpoint Saved');
                this.saveSystem.saveGame(this.progression, this.player.checkpoint);
            } else if (d.type === 'switch' && !d.activated && Math.hypot(d.x - px, d.y - 20 - py) < 56) {
                prompt = 'Press E or F (Light Pulse) to Activate';
                this.nearestInteractable = { kind: 'switch', data: d };
            }
        }

        for (const ins of world.inscriptions || []) {
            if (Math.hypot(ins.x - px, ins.y - py) < 60) {
                prompt = 'Press E to Read Inscription';
                this.nearestInteractable = { kind: 'inscription', data: ins };
            }
        }

        this.ui.setInteractPrompt(Boolean(prompt), prompt || '');

        if (this.input.isInteractPressed() && this.nearestInteractable) {
            if (this.nearestInteractable.kind === 'inscription') {
                this.dialogue.start(this.nearestInteractable.data);
            } else if (this.nearestInteractable.kind === 'switch') {
                this._activateSwitch(world, this.nearestInteractable.data);
            }
        }
    }

    _updateEnemiesAndCombat(world, dt) {
        const hitbox = this.player.combat.getActiveHitbox();
        const rawDmg = this.player.combat.getBaseDamage();

        for (let i = world.enemies.length - 1; i >= 0; i--) {
            const e = world.enemies[i];
            e.update(dt, this.player, this.physics, CollisionSystem, world.platforms);

            const illuminated = this.player.lantern.isPointIlluminated(e.x + e.width / 2, e.y + e.height / 2, this.player);
            if (illuminated && e.shadowShielded) e.expose(0.2);

            // Player melee hit
            if (hitbox && !e.dead && !this.player.combat.hitIds.has(e.id) && CollisionSystem.overlaps(hitbox, e)) {
                this.player.combat.hitIds.add(e.id);
                const knock = e.x >= this.player.x ? 1 : -1;
                const res = e.takeDamage(rawDmg, knock, illuminated);
                this.audio.playSfx('hit');
                this.camera.shake(4, 0.12);
                this.particles.spawn(e.x + e.width / 2, e.y + e.height / 2, 10, { color: '#ffe18c' });
                if (res.killed) {
                    this.progression.addScore(e.score);
                    if (this.progression.addXp(e.xp)) {
                        this.player.maxHp = 100 + (this.progression.playerLevel - 1) * 15;
                        this.player.heal(25);
                        this.ui.showToast(`Level Up! Lv.${this.progression.playerLevel}`);
                    }
                }
            }

            // Player Light Wave projectiles
            for (const proj of this.player.combat.projectiles) {
                if (!e.dead && !proj.hitIds.has(e.id) && CollisionSystem.overlaps(proj, e)) {
                    proj.hitIds.add(e.id);
                    const res = e.takeDamage(proj.damage, Math.sign(proj.vx), true);
                    this.audio.playSfx('hit');
                    if (res.killed) {
                        this.progression.addScore(e.score);
                        this.progression.addXp(e.xp);
                    }
                }
            }

            // Enemy melee & projectile damage to player
            if (!e.dead && e.state === 'attack' && CollisionSystem.overlaps(this.player, e)) {
                const res = this.player.takeDamage(e.damage, e.x > this.player.x ? -1 : 1);
                if (res === true) {
                    this.audio.playSfx('damage');
                    this.camera.shake(5, 0.18);
                }
            }
            for (let pi = e.projectiles.length - 1; pi >= 0; pi--) {
                const pr = e.projectiles[pi];
                const box = { x: pr.x - pr.radius, y: pr.y - pr.radius, width: pr.radius * 2, height: pr.radius * 2 };
                if (CollisionSystem.overlaps(this.player, box)) {
                    e.projectiles.splice(pi, 1);
                    const res = this.player.takeDamage(pr.damage, pr.vx > 0 ? 1 : -1);
                    if (res === true) this.audio.playSfx('damage');
                }
            }

            if (e.dead && e.deathTimer <= 0) {
                world.enemies.splice(i, 1);
            }
        }
    }

    _updateBoss(world, dt) {
        const boss = world.boss;
        if (!boss) return;

        if (!boss.active && !boss.dead && this.player.x >= world.bossTriggerX) {
            boss.active = true;
            this.audio.playMusic('boss');
            this.ui.showToast(`${boss.name} Awakens!`);
        }

        if (!boss.active) return;

        boss.update(dt, this.player, this.physics, CollisionSystem, world.platforms, this.audio);

        const hitbox = this.player.combat.getActiveHitbox();
        const illuminated = this.player.lantern.isPointIlluminated(boss.x + boss.width / 2, boss.y + boss.height / 2, this.player);

        if (hitbox && !boss.dead && !this.player.combat.hitIds.has(boss.id) && CollisionSystem.overlaps(hitbox, boss)) {
            this.player.combat.hitIds.add(boss.id);
            boss.takeDamage(this.player.combat.getBaseDamage(), illuminated);
            this.audio.playSfx('hit');
            this.camera.shake(5, 0.14);
            this.particles.spawn(boss.x + boss.width / 2, boss.y + boss.height / 2, 12, { color: '#ffe18c' });
        }

        for (const proj of this.player.combat.projectiles) {
            if (!boss.dead && !proj.hitIds.has(boss.id) && CollisionSystem.overlaps(proj, boss)) {
                proj.hitIds.add(boss.id);
                boss.takeDamage(proj.damage, true);
                this.audio.playSfx('hit');
            }
        }

        if (!boss.dead && CollisionSystem.overlaps(this.player, boss)) {
            const res = this.player.takeDamage(20, boss.x > this.player.x ? -1 : 1);
            if (res === true) {
                this.audio.playSfx('damage');
                this.camera.shake(6, 0.2);
            }
        }

        for (let i = boss.projectiles.length - 1; i >= 0; i--) {
            const pr = boss.projectiles[i];
            const box = { x: pr.x - pr.radius, y: pr.y - pr.radius, width: pr.radius * 2, height: pr.radius * 2 };
            if (CollisionSystem.overlaps(this.player, box)) {
                boss.projectiles.splice(i, 1);
                const res = this.player.takeDamage(pr.damage, pr.vx > 0 ? 1 : -1);
                if (res === true) this.audio.playSfx('damage');
            }
        }

        if (boss.dead && this.state === 'playing') {
            this._onBossDefeated(world);
        }
    }

    _onBossDefeated(world) {
        this.player.victoryTimer = 2.0;
        this.audio.playSfx('victory');
        this.progression.addScore(2500 * world.id);
        this.progression.addXp(250 * world.id);
        this.progression.completeWorld(world.id);

        const achMap = { 1: 'hollow_slayer', 2: 'warden_slayer', 3: 'leviathan_slayer', 4: 'specter_slayer', 5: 'eternal_flame' };
        if (achMap[world.id]) this.unlockAchievement(achMap[world.id]);

        const abilityMap = { 1: 'light_dash', 2: 'light_shield', 3: 'light_wave', 4: 'eternal_sunrise' };
        const unlockedAb = abilityMap[world.id];
        if (unlockedAb) this.progression.unlockAbility(unlockedAb);

        const durationSec = Math.max(10, Math.round((performance.now() - this.runStartTime) / 1000));
        this.saveSystem.saveGame(this.progression, world.spawn);

        if (world.id === 5) {
            this.state = 'complete';
            this.ui.showModal('screen-ending-choice');
            return;
        }

        this.api.submitScore({
            world_id: world.id,
            score: this.progression.score,
            shards_collected: this.progression.totalShardsCollected,
            duration_seconds: durationSec,
            worlds_completed: this.progression.completedWorlds.length
        }).catch(() => {});

        this.state = 'complete';
        const meta = WORLD_META[world.id - 1];
        document.getElementById('complete-title').textContent = `${meta.name.toUpperCase()} RESTORED`;
        document.getElementById('complete-subtitle').textContent = `Unlocked Ability: ${meta.rewardAbility}`;
        document.getElementById('complete-stats').innerHTML = `
            <div>Score: <strong>${this.progression.score}</strong></div>
            <div>Shards: <strong>${this.progression.shardsAvailable}</strong></div>
            <div>Level: <strong>${this.progression.playerLevel}</strong></div>
            <div>Time: <strong>${durationSec}s</strong></div>
        `;
        this.ui.showModal('screen-level-complete');
    }

    completeCampaign(endingChoice) {
        this.ui.hideAllModals();
        const durationSec = Math.max(10, Math.round((performance.now() - this.runStartTime) / 1000));
        this.api.submitScore({
            world_id: 5,
            score: this.progression.score + 5000,
            shards_collected: this.progression.totalShardsCollected,
            duration_seconds: durationSec,
            worlds_completed: 5,
            ending_choice: endingChoice
        }).catch(() => {});

        this.progression.addScore(5000);
        document.getElementById('complete-title').textContent = endingChoice === 'rekindle_dawn' ? 'THE DAWN RETURNS' : 'THE ETERNAL WATCH';
        document.getElementById('complete-subtitle').textContent = endingChoice === 'rekindle_dawn'
            ? 'Aren releases the Solheart into the heavens, bathing all five kingdoms in golden sunrise.'
            : 'Aren becomes the immortal Guardian of the Eternal Flame, keeping the shadows at bay forever.';
        document.getElementById('complete-stats').innerHTML = `
            <div>Final Score: <strong>${this.progression.score}</strong></div>
            <div>Worlds Restored: <strong>5 / 5</strong></div>
        `;
        document.getElementById('btn-next-world').classList.add('hidden');
        this.ui.showModal('screen-level-complete');
    }

    advanceToNextWorld() {
        const nextId = Math.min(5, this.progression.currentWorld + 1);
        document.getElementById('btn-next-world').classList.remove('hidden');
        this.startWorld(nextId);
    }

    _renderPlaying() {
        const ctx = this.ctx;
        const world = this.worldManager.currentWorld;
        const cam = this.camera.getRenderOffset();
        const lanternRevealed = this.player.lantern.active && this.player.lantern.energy > 0;

        ctx.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

        // Layers 1-4
        this.parallax.renderBackground(ctx, world.id, cam.x);

        // Layer 5: World geometry, Shards, Inscriptions, Enemies, Boss, Player
        this.parallax.renderWorldGeometry(ctx, world, cam, lanternRevealed);

        // Light Shards
        for (const s of world.shards) {
            if (s.collected) continue;
            const sx = s.x - cam.x;
            const sy = s.y - cam.y + Math.sin(this.elapsedTime * 4 + s.x) * 4;
            ctx.fillStyle = 'rgba(245, 185, 66, 0.25)';
            ctx.beginPath();
            ctx.arc(sx, sy, 15, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = '#ffe18c';
            ctx.beginPath();
            ctx.moveTo(sx, sy - 10);
            ctx.lineTo(sx + 7, sy);
            ctx.lineTo(sx, sy + 10);
            ctx.lineTo(sx - 7, sy);
            ctx.closePath();
            ctx.fill();
        }

        // Inscription tablets
        for (const ins of world.inscriptions || []) {
            const ix = ins.x - cam.x;
            const iy = ins.y - cam.y;
            ctx.fillStyle = '#2d374c';
            ctx.fillRect(ix - 12, iy - 32, 24, 32);
            ctx.fillStyle = '#4cd9c8';
            ctx.fillRect(ix - 6, iy - 24, 12, 3);
            ctx.fillRect(ix - 6, iy - 17, 12, 3);
        }

        // Enemies & Boss
        for (const e of world.enemies) {
            EnemyRenderer.drawEnemy(ctx, e, cam);
        }
        if (world.boss) {
            EnemyRenderer.drawBoss(ctx, world.boss, cam);
        }

        // Player Light Wave projectiles
        for (const proj of this.player.combat.projectiles) {
            ctx.fillStyle = proj.color;
            ctx.fillRect(proj.x - cam.x, proj.y - cam.y, proj.width, proj.height);
        }

        // Aren
        CharacterRenderer.drawAren(ctx, this.player, cam, this.elapsedTime);

        // Particles & Layer 6 Foreground
        this.particles.render(ctx, cam);
        this.parallax.renderForeground(ctx, world.id, cam.x);

        // Dynamic Lighting & Solheart Lantern
        this.lighting.render(ctx, this.player, cam, this.player.lantern);
    }
}
