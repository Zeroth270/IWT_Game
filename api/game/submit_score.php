<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../utils/Response.php';
require_once __DIR__ . '/../utils/Security.php';
require_once __DIR__ . '/../utils/Validator.php';

$userId = Security::requireAuth();
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    Response::error('Method not allowed.', 405);
}
Security::verifyCsrf();

$data = Security::readJsonBody();
$worldId         = (int) ($data['world_id'] ?? 1);
$score           = (int) ($data['score'] ?? 0);
$shardsCollected = (int) ($data['shards_collected'] ?? 0);
$duration        = (int) ($data['duration_seconds'] ?? 0);
$worldsCompleted = max(0, min(5, (int) ($data['worlds_completed'] ?? 0)));
$endingChoice    = isset($data['ending_choice']) ? substr((string) $data['ending_choice'], 0, 32) : null;

if (!Validator::sanitizeScore($score, $worldId, $shardsCollected, $duration)) {
    Response::error('Score failed server-side validation.', 422);
}

try {
    $pdo = Database::getConnection();
    $pdo->beginTransaction();

    $ins = $pdo->prepare(
        'INSERT INTO game_scores (user_id, world_id, score, shards_collected, duration_seconds, ending_choice)
         VALUES (:uid, :wid, :sc, :sh, :dur, :end)'
    );
    $ins->execute([
        'uid' => $userId,
        'wid' => $worldId,
        'sc'  => $score,
        'sh'  => $shardsCollected,
        'dur' => $duration,
        'end' => $endingChoice,
    ]);

    $lb = $pdo->prepare(
        'UPDATE leaderboard
         SET highest_score = GREATEST(highest_score, :sc),
             worlds_completed = GREATEST(worlds_completed, :wc),
             total_shards = GREATEST(total_shards, :sh),
             completion_date = IF(:sc >= highest_score, NOW(), completion_date)
         WHERE user_id = :uid'
    );
    $lb->execute([
        'sc'  => $score,
        'wc'  => $worldsCompleted,
        'sh'  => $shardsCollected,
        'uid' => $userId,
    ]);

    $pdo->commit();
    Response::ok(['message' => 'Score recorded.']);
} catch (Throwable $e) {
    if (isset($pdo) && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    Response::error('Failed to submit score.', 500);
}
