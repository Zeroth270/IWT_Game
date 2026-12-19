<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../utils/Response.php';
require_once __DIR__ . '/../utils/Security.php';

$userId = Security::requireAuth();

try {
    $pdo = Database::getConnection();
    $stmt = $pdo->prepare(
        'SELECT pr.player_level, pr.xp, pr.weapon_level, pr.lantern_level, pr.total_shards, pr.unlocked_abilities,
                pg.highest_world_unlocked, pg.completed_worlds, pg.current_world, pg.checkpoint_x, pg.checkpoint_y, pg.collected_shard_ids
         FROM player_profiles pr
         JOIN player_progress pg ON pg.user_id = pr.user_id
         WHERE pr.user_id = :uid LIMIT 1'
    );
    $stmt->execute(['uid' => $userId]);
    $row = $stmt->fetch();

    if (!$row) {
        Response::error('Saved progress not found.', 404);
    }

    $row['unlocked_abilities']  = json_decode((string) $row['unlocked_abilities'], true) ?: ['pulse'];
    $row['completed_worlds']    = json_decode((string) $row['completed_worlds'], true) ?: [];
    $row['collected_shard_ids'] = json_decode((string) $row['collected_shard_ids'], true) ?: [];

    $achStmt = $pdo->prepare('SELECT achievement_id FROM player_achievements WHERE user_id = :uid');
    $achStmt->execute(['uid' => $userId]);
    $row['achievements'] = array_column($achStmt->fetchAll(), 'achievement_id');

    Response::ok(['progress' => $row]);
} catch (Throwable $e) {
    Response::error('Failed to load progress.', 500);
}
