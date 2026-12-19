<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../utils/Response.php';
require_once __DIR__ . '/../utils/Security.php';

$userId = Security::requireAuth();

try {
    $pdo = Database::getConnection();
    $stmt = $pdo->prepare(
        'SELECT u.username, u.created_at, p.player_level, p.xp, p.weapon_level, p.lantern_level, p.total_shards, p.unlocked_abilities
         FROM users u
         JOIN player_profiles p ON p.user_id = u.id
         WHERE u.id = :uid LIMIT 1'
    );
    $stmt->execute(['uid' => $userId]);
    $profile = $stmt->fetch();

    if (!$profile) {
        Response::error('Profile not found.', 404);
    }

    $profile['unlocked_abilities'] = json_decode((string) $profile['unlocked_abilities'], true) ?: ['pulse'];

    $achStmt = $pdo->prepare(
        'SELECT a.id, a.title, a.description, a.points, pa.unlocked_at
         FROM player_achievements pa
         JOIN achievements a ON a.id = pa.achievement_id
         WHERE pa.user_id = :uid'
    );
    $achStmt->execute(['uid' => $userId]);

    Response::ok([
        'profile' => $profile,
        'achievements' => $achStmt->fetchAll(),
    ]);
} catch (Throwable $e) {
    Response::error('Failed to load profile.', 500);
}
