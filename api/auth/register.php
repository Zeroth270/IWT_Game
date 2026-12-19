<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../utils/Response.php';
require_once __DIR__ . '/../utils/Security.php';
require_once __DIR__ . '/../utils/Validator.php';

Security::startSession();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    Response::error('Method not allowed.', 405);
}

$data = Security::readJsonBody();
$username = trim((string) ($data['username'] ?? ''));
$email    = trim((string) ($data['email'] ?? ''));
$password = (string) ($data['password'] ?? '');

if (!Validator::username($username)) {
    Response::error('Username must be 3-20 alphanumeric or underscore characters.');
}
if (!Validator::email($email)) {
    Response::error('Please provide a valid email address.');
}
if (strlen($password) < 6) {
    Response::error('Password must be at least 6 characters.');
}

try {
    $pdo = Database::getConnection();
    $stmt = $pdo->prepare('SELECT id FROM users WHERE username = :u OR email = :e LIMIT 1');
    $stmt->execute(['u' => $username, 'e' => $email]);
    if ($stmt->fetch()) {
        Response::error('Username or email is already registered.', 409);
    }

    $pdo->beginTransaction();

    $hash = password_hash($password, PASSWORD_DEFAULT);
    $insertUser = $pdo->prepare('INSERT INTO users (username, email, password_hash) VALUES (:u, :e, :p)');
    $insertUser->execute(['u' => $username, 'e' => $email, 'p' => $hash]);
    $userId = (int) $pdo->lastInsertId();

    $insertProfile = $pdo->prepare(
        'INSERT INTO player_profiles (user_id, unlocked_abilities) VALUES (:uid, :abilities)'
    );
    $insertProfile->execute([
        'uid' => $userId,
        'abilities' => json_encode(['pulse']),
    ]);

    $insertProgress = $pdo->prepare(
        'INSERT INTO player_progress (user_id, completed_worlds, collected_shard_ids) VALUES (:uid, :cw, :cs)'
    );
    $insertProgress->execute([
        'uid' => $userId,
        'cw' => json_encode([]),
        'cs' => json_encode([]),
    ]);

    $insertLb = $pdo->prepare('INSERT INTO leaderboard (user_id, username) VALUES (:uid, :u)');
    $insertLb->execute(['uid' => $userId, 'u' => $username]);

    $pdo->commit();

    session_regenerate_id(true);
    $_SESSION['user_id'] = $userId;
    $_SESSION['username'] = $username;

    Response::ok([
        'user' => ['id' => $userId, 'username' => $username],
        'csrf_token' => $_SESSION['csrf_token'],
    ]);
} catch (Throwable $e) {
    if (isset($pdo) && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    Response::error('Registration failed. Check database connection.', 500);
}
