import { WEAPON_TIERS, WORLD_META } from '../core/Constants.js';
import { ACHIEVEMENT_CATALOG } from '../systems/ProgressionManager.js';
import { CharacterRenderer } from '../rendering/CharacterRenderer.js';

export class UIManager {
    constructor(engine) {
        this.engine = engine;
        this.toastTimer = null;
        this.authMode = 'login';

        this._initPortrait();
        this._bindButtons();
        this._bindSettings();
        this._bindAuth();
    }

    _initPortrait() {
        const canvas = document.getElementById('hud-portrait-canvas');
        if (canvas) {
            const ctx = canvas.getContext('2d');
            CharacterRenderer.drawPortrait(ctx);
        }
    }

    _bindButtons() {
        document.getElementById('btn-new-game').addEventListener('click', () => {
            this.engine.audio.init();
            this.engine.startNewGame();
        });

        document.getElementById('btn-continue').addEventListener('click', () => {
            this.engine.audio.init();
            this.engine.continueGame();
        });

        document.getElementById('btn-world-select').addEventListener('click', () => {
            this.renderWorldSelect();
            this.showModal('screen-worlds');
        });

        document.getElementById('btn-leaderboard').addEventListener('click', () => {
            this.openLeaderboard();
        });

        document.getElementById('btn-achievements').addEventListener('click', () => {
            this.renderAchievements();
            this.showModal('screen-achievements');
        });

        document.getElementById('btn-settings').addEventListener('click', () => this.showModal('screen-settings'));
        document.getElementById('btn-credits').addEventListener('click', () => this.showModal('screen-credits'));
        document.getElementById('btn-menu-auth').addEventListener('click', () => this.openAuthModal());

        // HUD & Pause buttons
        document.getElementById('btn-hud-pause').addEventListener('click', () => this.engine.togglePause());
        document.getElementById('btn-hud-upgrades').addEventListener('click', () => {
            this.engine.pause();
            this.renderUpgrades();
            this.showModal('screen-upgrades');
        });

        document.getElementById('btn-resume').addEventListener('click', () => this.engine.resume());
        document.getElementById('btn-restart-checkpoint').addEventListener('click', () => {
            this.hideAllModals();
            this.engine.player.respawn();
            this.engine.resume();
        });
        document.getElementById('btn-pause-upgrades').addEventListener('click', () => {
            this.renderUpgrades();
            this.showModal('screen-upgrades');
        });
        document.getElementById('btn-pause-controls').addEventListener('click', () => this.showModal('screen-controls'));
        document.getElementById('btn-pause-settings').addEventListener('click', () => this.showModal('screen-settings'));
        document.getElementById('btn-pause-menu').addEventListener('click', () => this.engine.returnToMenu());

        // Level Complete / Game Over / Ending Choice
        document.getElementById('btn-next-world').addEventListener('click', () => {
            this.hideAllModals();
            this.engine.advanceToNextWorld();
        });
        document.getElementById('btn-complete-menu').addEventListener('click', () => this.engine.returnToMenu());
        document.getElementById('btn-respawn').addEventListener('click', () => {
            this.hideAllModals();
            this.engine.player.respawn();
            this.engine.state = 'playing';
        });
        document.getElementById('btn-gameover-menu').addEventListener('click', () => this.engine.returnToMenu());

        document.getElementById('btn-ending-dawn').addEventListener('click', () => {
            this.engine.completeCampaign('rekindle_dawn');
        });
        document.getElementById('btn-ending-guardian').addEventListener('click', () => {
            this.engine.completeCampaign('eternal_watch');
        });

        // Close modal buttons
        document.querySelectorAll('.btn-close-modal').forEach((btn) => {
            btn.addEventListener('click', () => {
                const target = btn.getAttribute('data-close');
                if (target) document.getElementById(target).classList.add('hidden');
                if (this.engine.state === 'paused' && !this._anyModalOpen()) {
                    this.showModal('screen-pause');
                }
            });
        });
    }

    _bindSettings() {
        const master = document.getElementById('set-master-vol');
        const music = document.getElementById('set-music-vol');
        const sfx = document.getElementById('set-sfx-vol');
        const mute = document.getElementById('set-mute');
        const touch = document.getElementById('set-touch-mode');

        const apply = () => {
            const settings = {
                master: master.value / 100,
                music: music.value / 100,
                sfx: sfx.value / 100,
                muted: mute.checked,
                touchMode: touch.value
            };
            this.engine.audio.setVolumes(settings);
            this.engine.saveSystem.saveSettings(settings);
            this.updateMobileControlsVisibility(settings.touchMode);
        };

        [master, music, sfx, mute, touch].forEach((el) => el.addEventListener('input', apply));

        const saved = this.engine.saveSystem.loadSettings();
        if (saved) {
            master.value = Math.round((saved.master ?? 0.75) * 100);
            music.value = Math.round((saved.music ?? 0.65) * 100);
            sfx.value = Math.round((saved.sfx ?? 0.85) * 100);
            mute.checked = !!saved.muted;
            touch.value = saved.touchMode || 'auto';
            apply();
        } else {
            this.updateMobileControlsVisibility('auto');
        }

        document.getElementById('btn-fullscreen').addEventListener('click', () => {
            const container = document.getElementById('game-container');
            if (!document.fullscreenElement) {
                container.requestFullscreen?.().catch(() => {});
            } else {
                document.exitFullscreen?.().catch(() => {});
            }
        });
    }

    updateMobileControlsVisibility(mode) {
        const el = document.getElementById('mobile-controls');
        if (!el) return;
        const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
        const show = mode === 'on' || (mode === 'auto' && isTouch);
        el.classList.toggle('hidden', !show || this.engine.state !== 'playing');
    }

    _bindAuth() {
        const tabLogin = document.getElementById('tab-login');
        const tabReg = document.getElementById('tab-register');
        const emailInput = document.getElementById('auth-email');
        const submitBtn = document.getElementById('auth-submit-btn');
        const form = document.getElementById('auth-form');
        const errorEl = document.getElementById('auth-error');

        const setMode = (mode) => {
            this.authMode = mode;
            tabLogin.classList.toggle('active', mode === 'login');
            tabReg.classList.toggle('active', mode === 'register');
            emailInput.classList.toggle('hidden', mode === 'login');
            emailInput.required = mode === 'register';
            submitBtn.textContent = mode === 'login' ? 'Login' : 'Create Account';
            errorEl.classList.add('hidden');
        };

        tabLogin.addEventListener('click', () => setMode('login'));
        tabReg.addEventListener('click', () => setMode('register'));

        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            errorEl.classList.add('hidden');
            const username = document.getElementById('auth-username').value.trim();
            const email = emailInput.value.trim();
            const password = document.getElementById('auth-password').value;

            try {
                if (this.authMode === 'register') {
                    await this.engine.api.register(username, email, password);
                } else {
                    await this.engine.api.login(username, password);
                }
                await this.engine.syncAfterLogin();
                this.refreshAuthStatus();
                document.getElementById('screen-auth').classList.add('hidden');
                this.showToast(`Welcome, ${username}!`);
            } catch (err) {
                errorEl.textContent = err.message;
                errorEl.classList.remove('hidden');
            }
        });

        document.getElementById('btn-logout').addEventListener('click', async () => {
            await this.engine.api.logout();
            this.refreshAuthStatus();
            document.getElementById('screen-auth').classList.add('hidden');
        });
    }

    openAuthModal() {
        const loggedIn = !!this.engine.api.user;
        document.getElementById('auth-form').classList.toggle('hidden', loggedIn);
        document.querySelector('.auth-tabs').classList.toggle('hidden', loggedIn);
        document.getElementById('auth-logged-in-panel').classList.toggle('hidden', !loggedIn);
        if (loggedIn) {
            document.getElementById('auth-current-user').textContent = this.engine.api.user.username;
        }
        this.showModal('screen-auth');
    }

    refreshAuthStatus() {
        const statusEl = document.getElementById('menu-account-status');
        const btn = document.getElementById('btn-menu-auth');
        if (this.engine.api.user) {
            statusEl.textContent = `Signed in: ${this.engine.api.user.username}`;
            btn.textContent = 'Account';
        } else {
            statusEl.textContent = 'Playing as Guest (Local Save)';
            btn.textContent = 'Sign In / Register';
        }
        document.getElementById('btn-continue').disabled = !this.engine.saveSystem.hasLocalSave() && !this.engine.api.user;
    }

    setLoadingProgress(pct, text) {
        document.getElementById('loading-bar-fill').style.width = `${pct}%`;
        document.getElementById('loading-status').textContent = text;
    }

    showScreen(screenId) {
        document.getElementById('screen-loading').classList.add('hidden');
        document.getElementById('screen-menu').classList.toggle('hidden', screenId !== 'menu');
        document.getElementById('hud-layer').classList.toggle('hidden', screenId !== 'hud');
        const touchMode = document.getElementById('set-touch-mode')?.value || 'auto';
        this.updateMobileControlsVisibility(touchMode);
    }

    showModal(id) {
        document.getElementById(id).classList.remove('hidden');
    }

    hideAllModals() {
        document.querySelectorAll('.modal-screen').forEach((m) => m.classList.add('hidden'));
    }

    _anyModalOpen() {
        return Array.from(document.querySelectorAll('.modal-screen')).some((m) => !m.classList.contains('hidden'));
    }

    showToast(msg) {
        const el = document.getElementById('hud-toast');
        el.textContent = msg;
        el.classList.remove('hidden');
        clearTimeout(this.toastTimer);
        this.toastTimer = setTimeout(() => el.classList.add('hidden'), 2800);
    }

    updateHUD(player, progression, world, areaName) {
        document.getElementById('hud-level-badge').textContent = `Lv.${progression.playerLevel}`;
        document.getElementById('hud-health-fill').style.width = `${(player.hp / player.maxHp) * 100}%`;
        document.getElementById('hud-health-text').textContent = `${Math.ceil(player.hp)} / ${player.maxHp}`;

        document.getElementById('hud-lantern-fill').style.width = `${(player.lantern.energy / player.lantern.maxEnergy) * 100}%`;
        document.getElementById('hud-lantern-text').textContent = `${Math.round(player.lantern.energy)} / ${player.lantern.maxEnergy}`;

        const tier = WEAPON_TIERS[progression.weaponLevel - 1] || WEAPON_TIERS[0];
        document.getElementById('hud-weapon-tier').textContent = `Solbringer: ${tier.name}`;

        const pulseReady = player.lantern.canPulse() ? 'Pulse Ready' : `Pulse ${player.lantern.pulseCooldown.toFixed(1)}s`;
        document.getElementById('hud-ability-ready').textContent = pulseReady;

        document.getElementById('hud-world-title').textContent = world.name;
        document.getElementById('hud-area-title').textContent = areaName;
        document.getElementById('hud-shards').textContent = String(progression.shardsAvailable);
        document.getElementById('hud-score').textContent = String(progression.score);

        // Boss bar
        const bossContainer = document.getElementById('hud-boss-container');
        if (world.boss && world.boss.active && !world.boss.dead) {
            bossContainer.classList.remove('hidden');
            document.getElementById('hud-boss-name').textContent = world.boss.name;
            document.getElementById('hud-boss-phase').textContent = `${world.boss.title} — Phase ${world.boss.phase}`;
            document.getElementById('hud-boss-fill').style.width = `${(world.boss.hp / world.boss.maxHp) * 100}%`;
        } else {
            bossContainer.classList.add('hidden');
        }
    }

    setInteractPrompt(visible, text = 'Press E to Inspect') {
        const el = document.getElementById('hud-interact-prompt');
        el.classList.toggle('hidden', !visible);
        if (visible) el.innerHTML = text.replace('E', '<span class="key-cap">E</span>');
    }

    renderWorldSelect() {
        const grid = document.getElementById('world-select-grid');
        const prog = this.engine.progression;
        grid.innerHTML = '';

        WORLD_META.forEach((w) => {
            const unlocked = w.id <= prog.highestWorldUnlocked;
            const completed = prog.completedWorlds.includes(w.id);
            const card = document.createElement('div');
            card.className = `world-card ${unlocked ? 'unlocked' : 'locked'}`;
            card.innerHTML = `
                <strong>World ${w.id}: ${w.name}</strong>
                <span style="font-size:0.78rem;color:var(--text-muted)">${w.subtitle}</span>
                <span style="font-size:0.75rem;color:var(--gold)">Boss: ${w.boss}</span>
                <span style="font-size:0.75rem;color:var(--cyan)">${completed ? 'Restored' : unlocked ? 'Unlocked' : 'Locked'}</span>
            `;
            const btn = document.createElement('button');
            btn.className = unlocked ? 'btn-primary' : 'btn-secondary';
            btn.disabled = !unlocked;
            btn.textContent = unlocked ? 'Enter World' : 'Locked';
            btn.addEventListener('click', () => {
                this.engine.audio.init();
                this.hideAllModals();
                this.engine.startWorld(w.id);
            });
            card.appendChild(btn);
            grid.appendChild(card);
        });
    }

    renderUpgrades() {
        const prog = this.engine.progression;
        document.getElementById('upg-shards-count').textContent = prog.shardsAvailable;
        document.getElementById('upg-player-level').textContent = prog.playerLevel;
        document.getElementById('upg-player-xp').textContent = `${prog.xp} / ${prog.xpForNextLevel()}`;

        const container = document.getElementById('upgrade-cards-container');
        container.innerHTML = '';

        // Solbringer Card
        const curW = WEAPON_TIERS[prog.weaponLevel - 1];
        const nextW = WEAPON_TIERS[prog.weaponLevel];
        const wCard = document.createElement('div');
        wCard.className = 'upgrade-card unlocked';
        wCard.innerHTML = `
            <strong>Solbringer (${curW.name} Lv.${prog.weaponLevel}/4)</strong>
            <span style="font-size:0.8rem;color:var(--text-muted)">${curW.description}</span>
            <span style="font-size:0.8rem">Damage: ${curW.damage}${nextW ? ` &rarr; ${nextW.damage}` : ' (MAX)'}</span>
        `;
        const wBtn = document.createElement('button');
        wBtn.className = 'btn-primary';
        wBtn.disabled = !prog.canUpgradeWeapon();
        wBtn.textContent = nextW ? `Upgrade (${nextW.shardCost} Shards)` : 'Max Level';
        wBtn.addEventListener('click', () => {
            if (prog.upgradeWeapon()) {
                this.engine.player.weaponLevel = prog.weaponLevel;
                if (prog.weaponLevel === 4) this.engine.unlockAchievement('solbringer_eternal');
                this.engine.audio.playSfx('victory');
                this.renderUpgrades();
            }
        });
        wCard.appendChild(wBtn);
        container.appendChild(wCard);

        // Solheart Lantern Card
        const lCost = prog.getLanternUpgradeCost();
        const lCard = document.createElement('div');
        lCard.className = 'upgrade-card unlocked';
        lCard.innerHTML = `
            <strong>Solheart Lantern (Lv.${prog.lanternLevel}/4)</strong>
            <span style="font-size:0.8rem;color:var(--text-muted)">Increases max light energy, reveal radius, and reduces drain.</span>
            <span style="font-size:0.8rem">Max Energy: ${100 + (prog.lanternLevel - 1) * 30}</span>
        `;
        const lBtn = document.createElement('button');
        lBtn.className = 'btn-primary';
        lBtn.disabled = !prog.canUpgradeLantern();
        lBtn.textContent = prog.lanternLevel < 4 ? `Upgrade (${lCost} Shards)` : 'Max Level';
        lBtn.addEventListener('click', () => {
            if (prog.upgradeLantern()) {
                this.engine.player.lantern.upgrade();
                this.engine.audio.playSfx('lantern');
                this.renderUpgrades();
            }
        });
        lCard.appendChild(lBtn);
        container.appendChild(lCard);
    }

    renderAchievements() {
        const grid = document.getElementById('achievements-grid');
        const unlockedSet = this.engine.progression.achievements;
        grid.innerHTML = '';

        ACHIEVEMENT_CATALOG.forEach((a) => {
            const unlocked = unlockedSet.has(a.id);
            const card = document.createElement('div');
            card.className = `achievement-card ${unlocked ? 'unlocked' : 'locked'}`;
            card.innerHTML = `
                <strong>${a.title}</strong>
                <span style="font-size:0.78rem;color:var(--text-muted)">${a.description}</span>
                <span style="font-size:0.75rem;color:var(--gold)">${unlocked ? 'Unlocked' : 'Locked'} &bull; ${a.points} pts</span>
            `;
            grid.appendChild(card);
        });
    }

    async openLeaderboard() {
        this.showModal('screen-leaderboard');
        const body = document.getElementById('leaderboard-body');
        const personal = document.getElementById('leaderboard-personal');
        body.innerHTML = '<tr><td colspan="6">Loading records...</td></tr>';
        personal.textContent = '';

        try {
            const res = await this.engine.api.getLeaderboard();
            const rows = res.top_players || [];
            if (res.personal_best) {
                const pb = res.personal_best;
                personal.innerHTML = `Your Best: <strong>#${pb.player_rank}</strong> &bull; Score: <strong>${pb.highest_score}</strong> &bull; Worlds: ${pb.worlds_completed}/5 &bull; Shards: ${pb.total_shards}`;
            } else {
                personal.textContent = 'Sign in to record your scores on the global leaderboard.';
            }

            if (rows.length === 0) {
                body.innerHTML = '<tr><td colspan="6">No runs recorded yet. Be the first!</td></tr>';
                return;
            }
            body.innerHTML = rows.map((r, idx) => `
                <tr>
                    <td>#${idx + 1}</td>
                    <td>${this._escapeHtml(r.username)}</td>
                    <td>${r.highest_score}</td>
                    <td>${r.worlds_completed}/5</td>
                    <td>${r.total_shards}</td>
                    <td>${String(r.completion_date).slice(0, 10)}</td>
                </tr>
            `).join('');
        } catch {
            personal.textContent = 'Online leaderboard requires PHP + MySQL (XAMPP) running.';
            body.innerHTML = '<tr><td colspan="6">Offline mode — start local PHP server to view online rankings.</td></tr>';
        }
    }

    _escapeHtml(str) {
        return String(str).replace(/[&<>"']/g, (m) => ({
            '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
        })[m]);
    }
}
