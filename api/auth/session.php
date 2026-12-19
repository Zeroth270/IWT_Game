<?php
declare(strict_types=1);

require_once __DIR__ . '/../utils/Response.php';
require_once __DIR__ . '/../utils/Security.php';

Security::startSession();

if (!empty($_SESSION['user_id'])) {
    Response::ok([
        'authenticated' => true,
        'user' => [
            'id' => (int) $_SESSION['user_id'],
            'username' => $_SESSION['username'] ?? '',
        ],
        'csrf_token' => $_SESSION['csrf_token'],
    ]);
}

Response::ok([
    'authenticated' => false,
    'csrf_token' => $_SESSION['csrf_token'],
]);
