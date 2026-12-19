<?php
declare(strict_types=1);

class Validator
{
    public static function username(string $name): bool
    {
        return (bool) preg_match('/^[a-zA-Z0-9_]{3,20}$/', $name);
    }

    public static function email(string $email): bool
    {
        return filter_var($email, FILTER_VALIDATE_EMAIL) !== false;
    }

    public static function sanitizeScore(int $score, int $worldId, int $shards, int $duration): bool
    {
        if ($worldId < 1 || $worldId > 5) return false;
        if ($score < 0 || $score > 250000) return false;
        if ($shards < 0 || $shards > 120) return false;
        if ($duration < 5) return false; // Impossible to complete a world in under 5s
        // Upper bound sanity check against theoretical max points per world/shard
        $maxAllowed = ($worldId * 18000) + ($shards * 500) + 10000;
        return $score <= $maxAllowed;
    }
}
