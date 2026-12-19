# Database Setup Instructions

1. Start **MySQL** in XAMPP (or standalone MySQL 8 / MariaDB).
2. Open **phpMyAdmin** at `http://localhost/phpmyadmin` or connect via CLI:
   ```bash
   mysql -u root -p < database/schema.sql
   ```
3. Verify that the database `the_last_light` was created with all 7 tables:
   - `users`
   - `player_profiles`
   - `game_scores`
   - `player_progress`
   - `achievements`
   - `player_achievements`
   - `leaderboard`
4. Default connection settings in `api/config/database.php`:
   - Host: `127.0.0.1`
   - Database: `the_last_light`
   - User: `root`
   - Password: `""` (empty, standard XAMPP default)
   - Override via environment variables `DB_HOST`, `DB_NAME`, `DB_USER`, `DB_PASS` in production.
