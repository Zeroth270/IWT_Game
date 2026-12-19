<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../utils/Response.php';
require_once __DIR__ . '/../utils/Security.php';

$userId = Security::requireAuth();
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    Response::error('Method not allowed.', 405);
}
Security::verifyCsrf();

$data = Security::readJsonBody();

$playerLevel       = max(1, min(99, (int) ($data['player_level'] ?? 1)));
$xp                = max(0, (int) ($data['xp'] ?? 0));
$weaponLevel       = max(1, min(4, (int) ($data['weapon_level'] ?? 1)));
$lanternLevel      = max(1, min(4, (int) ($data['lantern_level'] ?? 1)));
$totalShards       = max(0, (int) ($data['total_shards'] ?? 0));
$unlockedAbilities = is_array($data['unlocked_abilities'] ?? null) ? array_values($data['unlocked_abilities']) : ['pulse'];

$highestWorld      = max(1, min(5, (int) ($data['highest_world_unlocked'] ?? 1)));
$completedWorlds   = is_array($data['completed_worlds'] ?? null) ? array_values($data['completed_worlds']) : [];
$currentWorld      = max(1, min(5, (int) ($data['current_world'] ?? 1)));
$checkpointX       = (float) ($data['checkpoint_x'] ?? 100);
$checkpointY       = (float) ($data['checkpoint_y'] ?? 480);
$collectedShardIds = is_array($data['collected_shard_ids'] ?? null) ? array_values($data['collected_shard_ids']) : [];

try {
    $pdo = Database::getConnection();
    $pdo->beginTransaction();

    $pStmt = $pdo->prepare(
        'UPDATE player_profiles
         SET player_level = :lvl, xp = :xp, weapon_level = :wl, lantern_level = :ll, total_shards = :ts, unlocked_abilities = :ua
         WHERE user_id = :uid'
    );
    $pStmt->execute([
        'lvl' => $playerLevel,
        'xp'  => $xp,
        'wl'  => $weaponLevel,
        'll'  => $lanternLevel,
        'ts'  => $totalShards,
        'ua'  => json_encode($unlockedAbilities),
        'uid' => $userId,
    ]);

    $progStmt = $pdo->prepare(
        'UPDATE player_progress
         SET highest_world_unlocked = :hw, completed_worlds = :cw, current_world = :curw,
             checkpoint_x = :cx, checkpoint_y = :cy, collected_shard_ids = :cs
         WHERE user_id = :uid'
    );
    $progStmt->execute([
        'hw'   => $highestWorld,
        'cw'   => json_encode($completedWorlds),
        'curw' => $currentWorld,
        'cx'   => $checkpointX,
        'cy'   => $checkpointY,
        'cs'   => json_encode($collectedShardIds),
        'uid'  => $userId,
    ]);

    $lbStmt = $pdo->prepare(
        'UPDATE leaderboard
         SET worlds_completed = GREATEST(worlds_completed, :wc),
             total_shards = GREATEST(total_shards, :ts)
         WHERE user_id = :uid'
    );
    $lbStmt->execute([
        'wc'  => count($completedWorlds),
        'ts'  => count($collectedShardIds),
        'uid' => $userId,
    ]);

    $pdo->commit();
    Response::ok(['message' => 'Progress saved.']);
} catch (Throwable $e) {
    if (isset($pdo) && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    Response::error('Failed to save progress.', 500);
}
