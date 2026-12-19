import { WEAPON_TIERS } from '../core/Constants.js';

export const ACHIEVEMENT_CATALOG = [
    { id: 'first_spark', title: 'First Spark', description: 'Step into the Forgotten Woods with the Solheart Lantern.', points: 25 },
    { id: 'hollow_slayer', title: 'Bane of the Hollow', description: 'Defeat The Hollow Guardian in World 1.', points: 100 },
    { id: 'warden_slayer', title: 'Citadel Breaker', description: 'Defeat the Ash-Crowned Warden in World 2.', points: 120 },
    { id: 'leviathan_slayer', title: 'Crystal Shatterer', description: 'Defeat the Prism Leviathan in World 3.', points: 140 },
    { id: 'specter_slayer', title: 'Memory Keeper', description: 'Defeat The Mourning Specter in World 4.', points: 160 },
    { id: 'eternal_flame', title: 'Bringer of Dawn', description: 'Defeat Vaelor and complete The Last Light.', points: 250 },
    { id: 'solbringer_eternal', title: 'Forged in Sunfire', description: 'Upgrade Solbringer to Level 4 (Eternal).', points: 150 },
    { id: 'shard_seeker', title: 'Light Collector', description: 'Collect 25 Light Shards across the five worlds.', points: 100 }
];

export class ProgressionManager {
    constructor() {
        this.reset();
    }

    reset() {
        this.playerLevel = 1;
        this.xp = 0;
        this.score = 0;
        this.shardsAvailable = 0;
        this.totalShardsCollected = 0;
        this.weaponLevel = 1;
        this.lanternLevel = 1;
        this.unlockedAbilities = ['pulse'];
        this.highestWorldUnlocked = 1;
        this.completedWorlds = [];
        this.currentWorld = 1;
        this.collectedShardIds = new Set();
        this.achievements = new Set();
    }

    xpForNextLevel() {
        return this.playerLevel * 120;
    }

    addXp(amount) {
        this.xp += amount;
        let leveledUp = false;
        while (this.xp >= this.xpForNextLevel()) {
            this.xp -= this.xpForNextLevel();
            this.playerLevel += 1;
            leveledUp = true;
        }
        return leveledUp;
    }

    addScore(amount) {
        this.score += Math.max(0, Math.round(amount));
    }

    collectShard(id, value = 1) {
        if (this.collectedShardIds.has(id)) return false;
        this.collectedShardIds.add(id);
        this.shardsAvailable += value;
        this.totalShardsCollected += value;
        this.addScore(value * 150);
        return true;
    }

    canUpgradeWeapon() {
        if (this.weaponLevel >= 4) return false;
        const nextTier = WEAPON_TIERS[this.weaponLevel];
        return this.shardsAvailable >= nextTier.shardCost;
    }

    upgradeWeapon() {
        if (!this.canUpgradeWeapon()) return false;
        const nextTier = WEAPON_TIERS[this.weaponLevel];
        this.shardsAvailable -= nextTier.shardCost;
        this.weaponLevel += 1;
        return true;
    }

    getLanternUpgradeCost() {
        return this.lanternLevel * 6;
    }

    canUpgradeLantern() {
        return this.lanternLevel < 4 && this.shardsAvailable >= this.getLanternUpgradeCost();
    }

    upgradeLantern() {
        if (!this.canUpgradeLantern()) return false;
        this.shardsAvailable -= this.getLanternUpgradeCost();
        this.lanternLevel += 1;
        return true;
    }

    unlockAbility(ability) {
        if (!this.unlockedAbilities.includes(ability)) {
            this.unlockedAbilities.push(ability);
            return true;
        }
        return false;
    }

    completeWorld(worldId) {
        if (!this.completedWorlds.includes(worldId)) {
            this.completedWorlds.push(worldId);
        }
        if (worldId >= this.highestWorldUnlocked && worldId < 5) {
            this.highestWorldUnlocked = worldId + 1;
        }
    }

    unlockAchievement(id) {
        if (this.achievements.has(id)) return false;
        this.achievements.add(id);
        return true;
    }

    toPayload(checkpoint = { x: 100, y: 480 }) {
        return {
            player_level: this.playerLevel,
            xp: this.xp,
            weapon_level: this.weaponLevel,
            lantern_level: this.lanternLevel,
            total_shards: this.shardsAvailable,
            unlocked_abilities: this.unlockedAbilities,
            highest_world_unlocked: this.highestWorldUnlocked,
            completed_worlds: this.completedWorlds,
            current_world: this.currentWorld,
            checkpoint_x: checkpoint.x,
            checkpoint_y: checkpoint.y,
            collected_shard_ids: Array.from(this.collectedShardIds),
            achievements: Array.from(this.achievements),
            score: this.score
        };
    }

    fromPayload(data) {
        if (!data) return;
        this.playerLevel = Number(data.player_level || 1);
        this.xp = Number(data.xp || 0);
        this.weaponLevel = Number(data.weapon_level || 1);
        this.lanternLevel = Number(data.lantern_level || 1);
        this.shardsAvailable = Number(data.total_shards || 0);
        this.unlockedAbilities = Array.isArray(data.unlocked_abilities) ? data.unlocked_abilities : ['pulse'];
        this.highestWorldUnlocked = Number(data.highest_world_unlocked || 1);
        this.completedWorlds = Array.isArray(data.completed_worlds) ? data.completed_worlds : [];
        this.currentWorld = Number(data.current_world || 1);
        this.collectedShardIds = new Set(Array.isArray(data.collected_shard_ids) ? data.collected_shard_ids : []);
        this.totalShardsCollected = this.collectedShardIds.size;
        this.achievements = new Set(Array.isArray(data.achievements) ? data.achievements : []);
        if (data.score !== undefined) this.score = Number(data.score);
    }
}
