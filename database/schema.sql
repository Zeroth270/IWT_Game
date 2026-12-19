-- =========================================================
-- THE LAST LIGHT - MySQL Database Schema
-- =========================================================

CREATE DATABASE IF NOT EXISTS the_last_light
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE the_last_light;

-- 1. Users
CREATE TABLE IF NOT EXISTS users (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(32) NOT NULL UNIQUE,
    email VARCHAR(120) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP NULL DEFAULT NULL
) ENGINE=InnoDB;

-- 2. Player Profiles
CREATE TABLE IF NOT EXISTS player_profiles (
    user_id INT UNSIGNED PRIMARY KEY,
    player_level INT UNSIGNED NOT NULL DEFAULT 1,
    xp INT UNSIGNED NOT NULL DEFAULT 0,
    weapon_level TINYINT UNSIGNED NOT NULL DEFAULT 1,
    lantern_level TINYINT UNSIGNED NOT NULL DEFAULT 1,
    total_shards INT UNSIGNED NOT NULL DEFAULT 0,
    unlocked_abilities JSON NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_profile_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 3. Game Scores (Score History)
CREATE TABLE IF NOT EXISTS game_scores (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNSIGNED NOT NULL,
    world_id TINYINT UNSIGNED NOT NULL,
    score INT UNSIGNED NOT NULL,
    shards_collected INT UNSIGNED NOT NULL DEFAULT 0,
    duration_seconds INT UNSIGNED NOT NULL DEFAULT 0,
    ending_choice VARCHAR(32) NULL DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_scores_user (user_id),
    CONSTRAINT fk_scores_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 4. Player Progress (Completed Worlds & Checkpoints)
CREATE TABLE IF NOT EXISTS player_progress (
    user_id INT UNSIGNED PRIMARY KEY,
    highest_world_unlocked TINYINT UNSIGNED NOT NULL DEFAULT 1,
    completed_worlds JSON NOT NULL,
    current_world TINYINT UNSIGNED NOT NULL DEFAULT 1,
    checkpoint_x FLOAT NOT NULL DEFAULT 100,
    checkpoint_y FLOAT NOT NULL DEFAULT 480,
    collected_shard_ids JSON NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_progress_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 5. Achievements Catalog
CREATE TABLE IF NOT EXISTS achievements (
    id VARCHAR(48) PRIMARY KEY,
    title VARCHAR(80) NOT NULL,
    description VARCHAR(255) NOT NULL,
    points INT UNSIGNED NOT NULL DEFAULT 50
) ENGINE=InnoDB;

-- 6. Player Achievements
CREATE TABLE IF NOT EXISTS player_achievements (
    user_id INT UNSIGNED NOT NULL,
    achievement_id VARCHAR(48) NOT NULL,
    unlocked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, achievement_id),
    CONSTRAINT fk_pa_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_pa_ach FOREIGN KEY (achievement_id) REFERENCES achievements(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 7. Online Leaderboard (Aggregated Best Records)
CREATE TABLE IF NOT EXISTS leaderboard (
    user_id INT UNSIGNED PRIMARY KEY,
    username VARCHAR(32) NOT NULL,
    highest_score INT UNSIGNED NOT NULL DEFAULT 0,
    worlds_completed TINYINT UNSIGNED NOT NULL DEFAULT 0,
    total_shards INT UNSIGNED NOT NULL DEFAULT 0,
    completion_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_lb_score (highest_score DESC),
    CONSTRAINT fk_lb_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Seed Achievement Definitions
INSERT IGNORE INTO achievements (id, title, description, points) VALUES
('first_spark', 'First Spark', 'Kindle the Solheart Lantern and step into the Forgotten Woods.', 25),
('hollow_slayer', 'Bane of the Hollow', 'Defeat The Hollow Guardian in World 1.', 100),
('warden_slayer', 'Citadel Breaker', 'Defeat the Ash-Crowned Warden in World 2.', 120),
('leviathan_slayer', 'Crystal Shatterer', 'Defeat the Prism Leviathan in World 3.', 140),
('specter_slayer', 'Memory Keeper', 'Defeat The Mourning Specter in World 4.', 160),
('eternal_flame', 'Bringer of Dawn', 'Defeat Vaelor and complete The Last Light.', 250),
('solbringer_eternal', 'Forged in Sunfire', 'Upgrade Solbringer to Level 4 (Eternal).', 150),
('shard_seeker', 'Light Collector', 'Collect 25 Light Shards across the five worlds.', 100);
