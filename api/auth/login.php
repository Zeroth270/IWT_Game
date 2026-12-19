<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../utils/Response.php';
require_once __DIR__ . '/../utils/Security.php';

Security::startSession();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    Response::error('Method not allowed.', 405);
}

$data = Security::readJsonBody();
$username = trim((string) ($data['username'] ?? ''));
$password = (string) ($data['password'] ?? '');

if ($username === '' || $password === '') {
    Response::error('Username and password are required.');
}

try {
    $pdo = Database::getConnection();
    $stmt = $pdo->prepare('SELECT id, username, password_hash FROM users WHERE username = :u LIMIT 1');
    $stmt->execute(['u' => $username]);
    $user = $stmt->fetch();

    if (!$user || !password_verify($password, $user['password_hash'])) {
        Response::error('Invalid credentials.', 401);
    }

    $upd = $pdo->prepare('UPDATE users SET last_login = NOW() WHERE id = :id');
    $upd->execute(['id' => $user['id']]);

    session_regenerate_id(true);
    $_SESSION['user_id'] = (int) $user['id'];
    $_SESSION['username'] = $user['username'];

    Response::ok([
        'user' => ['id' => (int) $user['id'], 'username' => $user['username']],
        'csrf_token' => $_SESSION['csrf_token'],
    ]);
} catch (Throwable $e) {
    Response::error('Login failed. Check database connection.', 500);
}
