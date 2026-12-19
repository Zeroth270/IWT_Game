# THE LAST LIGHT – A World Without Dawn

**Tagline:** *When the world forgot the sun.*

A 2D dark-fantasy anime-inspired adventure platformer built with HTML5 Canvas, modular Vanilla ES6+ JavaScript, Web Audio API, PHP 8 REST APIs, and MySQL.

---

## Project Structure

- `index.html` – 16:9 responsive game container, HUD, menus, modals, and mobile touch controls.
- `css/style.css` – Dark-fantasy gold/abyss UI styling and responsive layout.
- `js/core/` – `GameEngine`, `InputManager`, `CameraManager`, `PhysicsEngine`, `CollisionSystem`, `AudioManager`, `Constants`, `EventBus`.
- `js/rendering/` – `ParallaxRenderer` (6-layer parallax), `LightingSystem` (Solheart Lantern & Light Pulse), `ParticleSystem`, `CharacterRenderer` (Aren & Solbringer), `EnemyRenderer`.
- `js/entities/` – `Player`, `CombatManager`, `LanternSystem`, `Enemy`, `Boss`.
- `js/world/` – `World1.js` through `World5.js` and `WorldManager.js`.
- `js/systems/` – `ProgressionManager`, `SaveSystem`, `DialogueSystem`, `ApiClient`.
- `js/ui/` – `UIManager`.
- `api/` – PHP 8 PDO REST APIs (`auth/`, `game/`, `leaderboard/`, `config/`, `utils/`).
- `database/schema.sql` – MySQL schema for all 7 tables + seeded achievements.

## Local Development (XAMPP)

1. Copy the `GAME` folder into `C:\xampp\htdocs\the-last-light`.
2. Start **Apache** and **MySQL** in the XAMPP Control Panel.
3. Import `database/schema.sql` via phpMyAdmin (`http://localhost/phpmyadmin`) or MySQL CLI.
4. Open `http://localhost/the-last-light/` in a modern browser.

> Note: You can also test the frontend offline/guest mode via any static HTTP server (e.g., `npx serve .`), while online authentication, cloud saves, and the global leaderboard require PHP + MySQL.
