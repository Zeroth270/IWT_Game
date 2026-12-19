# Deployment Instructions

1. **Web Server:** Apache or Nginx with PHP 8.0+ (`pdo_mysql` extension enabled) and MySQL 8.0+ / MariaDB 10.4+.
2. **Database:** Import `database/schema.sql` into your production MySQL instance.
3. **Environment Variables:** Configure `DB_HOST`, `DB_NAME`, `DB_USER`, `DB_PASS` on your server (never hardcode production credentials in `api/config/database.php`).
4. **HTTPS:** Serve the application over HTTPS and set `'secure' => true` in `api/utils/Security.php` session cookie params.
5. **Upload:** Deploy all files (`index.html`, `css/`, `js/`, `api/`) to your web root.
