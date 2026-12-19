<?php
declare(strict_types=1);

class Security
{
    public static function startSession(): void
    {
        if (session_status() === PHP_SESSION_NONE) {
            session_set_cookie_params([
                'lifetime' => 86400 * 7,
                'path' => '/',
                'httponly' => true,
                'samesite' => 'Lax',
            ]);
            session_start();
        }
        if (empty($_SESSION['csrf_token'])) {
            $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
        }
    }

    public static function requireAuth(): int
    {
        self::startSession();
        if (empty($_SESSION['user_id'])) {
            Response::error('Authentication required.', 401);
        }
        return (int) $_SESSION['user_id'];
    }

    public static function verifyCsrf(): void
    {
        self::startSession();
        $headerToken = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
        $sessionToken = $_SESSION['csrf_token'] ?? '';
        if (!$headerToken || !$sessionToken || !hash_equals($sessionToken, $headerToken)) {
            Response::error('Invalid CSRF token.', 403);
        }
    }

    public static function readJsonBody(): array
    {
        $raw = file_get_contents('php://input');
        if (!$raw) {
            return [];
        }
        $decoded = json_decode($raw, true);
        return is_array($decoded) ? $decoded : [];
    }
}
