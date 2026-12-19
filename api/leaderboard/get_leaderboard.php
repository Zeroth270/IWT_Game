<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../utils/Response.php';
require_once __DIR__ . '/../utils/Security.php';

Security::startSession();

try {
    $pdo = Database::getConnection();

    $topStmt = $pdo->query(
        'SELECT username, highest_score, worlds_completed, total_shards, completion_date
         FROM leaderboard
         WHERE highest_score > 0
         ORDER BY highest_score DESC, worlds_completed DESC, completion_date ASC
         LIMIT 10'
    );
    $topPlayers = $topStmt->fetchAll();

    $personalBest = null;
    $scoreHistory = [];

    if (!empty($_SESSION['user_id'])) {
        $uid = (int) $_SESSION['user_id'];
        $pbStmt = $pdo->prepare(
            'SELECT l.username, l.highest_score, l.worlds_completed, l.total_shards, l.completion_date,
                    (SELECT COUNT(*) + 1 FROM leaderboard l2 WHERE l2.highest_score > l.highest_score) AS player_rank
             FROM leaderboard l
             WHERE l.user_id = :uid LIMIT 1'
        );
        $pbStmt->execute(['uid' => $uid]);
        $personalBest = $pbStmt->fetch() ?: null;

        $histStmt = $pdo->prepare(
            'SELECT world_id, score, shards_collected, duration_seconds, ending_choice, created_at
             FROM game_scores
             WHERE user_id = :uid
             ORDER BY created_at DESC
             LIMIT 10'
        );
        $histStmt->execute(['uid' => $uid]);
        $scoreHistory = $histStmt->fetchAll();
    }

    Response::ok([
        'top_players'   => $topPlayers,
        'personal_best' => $personalBest,
        'score_history' => $scoreHistory,
    ]);
} catch (Throwable $e) {
    Response::error('Failed to load leaderboard.', 500);
}
