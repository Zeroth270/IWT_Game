import { GameEngine } from './core/GameEngine.js';

window.addEventListener('DOMContentLoaded', () => {
    const engine = new GameEngine();
    window.__THE_LAST_LIGHT__ = engine;
    engine.init();
});
