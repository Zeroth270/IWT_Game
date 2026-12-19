# Testing Checklist

## Gameplay & Mechanics
- [ ] **Main Menu:** New Game, Continue, World Selection, Leaderboard, Achievements, Settings, Credits, Sign In/Register all open and function.
- [ ] **World 1 (Forgotten Woods):** All 5 areas playable; tutorial inscription readable; hidden platforms revealed by Lantern/Pulse; Sun Pillars open the Sanctuary Gate; Hollow Guardian boss transitions to Phase 2 and awards Light Dash on defeat.
- [ ] **Solbringer Combat:** 3-hit combo (5-hit at Lv.2+), upward slash, dash slash, charged slash, and weapon upgrades Lv.1–4 work and update blade visuals & damage.
- [ ] **Solheart Lantern:** Drains when active, regenerates with Light Shards, exposes shadow-shielded enemies (`Lost Soul`, `Forest Stalker`, `Abyss Guardian`) for bonus damage.
- [ ] **Worlds 2–5:** Each world loads with distinct palette, enemies, puzzle gates, bosses, and World 5 presents the dual ending choice.
- [ ] **Audio & Mobile:** Volume sliders, mute toggle, and mobile touch controls function.

## Backend & Security
- [ ] User registration & login (`password_hash` / `password_verify`, session cookies).
- [ ] CSRF token verified on all state-changing POST endpoints.
- [ ] Score submission rejects tampered scores via `Validator::sanitizeScore`.
- [ ] Online Leaderboard displays Top 10 players and personal best rank.
