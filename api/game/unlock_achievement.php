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
$achId = trim((string) ($data['achievement_id'] ?? ''));

if ($achId === '') {
    Response::error('Achievement ID is required.');
}

try {
    $pdo = Database::getConnection();
    $check = $pdo->prepare('SELECT id FROM achievements WHERE id = :id LIMIT 1');
    $check->execute(['id' => $achId]);
    if (!$check->fetch()) {
        Response::error('Unknown achievement.', 404);
    }

    $ins = $pdo->prepare('INSERT IGNORE INTO player_achievements (user_id, achievement_id) VALUES (:uid, :aid)');
    $ins->execute(['uid' => $userId, 'aid' => $achId]);

    Response::ok(['achievement_id' => $achId]);
} catch (Throwable $e) {
    Response::error('Failed to unlock achievement.', 500);
}
