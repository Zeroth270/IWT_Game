export class InputManager {
    constructor() {
        this.keys = new Set();
        this.justPressed = new Set();
        this.justReleased = new Set();
        this.touchState = {
            left: false,
            right: false,
            jump: false,
            attack: false,
            dash: false,
            lantern: false,
            pulse: false,
            special: false
        };
        this.prevTouchState = { ...this.touchState };
        this.attackHoldTime = 0;

        this._bindKeyboard();
        this._bindTouch();
    }

    _bindKeyboard() {
        window.addEventListener('keydown', (e) => {
            const code = e.code;
            if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(code)) {
                if (document.activeElement?.tagName !== 'INPUT') {
                    e.preventDefault();
                }
            }
            if (!this.keys.has(code)) {
                this.justPressed.add(code);
            }
            this.keys.add(code);
        });

        window.addEventListener('keyup', (e) => {
            const code = e.code;
            this.keys.delete(code);
            this.justReleased.add(code);
        });

        window.addEventListener('blur', () => {
            this.keys.clear();
        });
    }

    _bindTouch() {
        const map = {
            'touch-left': 'left',
            'touch-right': 'right',
            'touch-jump': 'jump',
            'touch-attack': 'attack',
            'touch-dash': 'dash',
            'touch-lantern': 'lantern',
            'touch-pulse': 'pulse',
            'touch-special': 'special'
        };

        Object.entries(map).forEach(([id, key]) => {
            const el = document.getElementById(id);
            if (!el) return;
            const onDown = (e) => {
                e.preventDefault();
                this.touchState[key] = true;
            };
            const onUp = (e) => {
                e.preventDefault();
                this.touchState[key] = false;
            };
            el.addEventListener('touchstart', onDown, { passive: false });
            el.addEventListener('touchend', onUp, { passive: false });
            el.addEventListener('touchcancel', onUp, { passive: false });
            el.addEventListener('mousedown', onDown);
            el.addEventListener('mouseup', onUp);
            el.addEventListener('mouseleave', onUp);
        });
    }

    update(dt) {
        if (this.isHeld('KeyJ') || this.isHeld('KeyZ') || this.touchState.attack) {
            this.attackHoldTime += dt;
        } else {
            this.attackHoldTime = 0;
        }
    }

    endFrame() {
        this.justPressed.clear();
        this.justReleased.clear();
        this.prevTouchState = { ...this.touchState };
    }

    isHeld(code) {
        return this.keys.has(code);
    }

    wasPressed(code) {
        return this.justPressed.has(code);
    }

    wasReleased(code) {
        return this.justReleased.has(code);
    }

    _touchJustPressed(name) {
        return this.touchState[name] && !this.prevTouchState[name];
    }

    _touchJustReleased(name) {
        return !this.touchState[name] && this.prevTouchState[name];
    }

    getMoveX() {
        let dir = 0;
        if (this.isHeld('KeyA') || this.isHeld('ArrowLeft') || this.touchState.left) dir -= 1;
        if (this.isHeld('KeyD') || this.isHeld('ArrowRight') || this.touchState.right) dir += 1;
        return dir;
    }

    isUpHeld() {
        return this.isHeld('KeyW') || this.isHeld('ArrowUp');
    }

    isJumpPressed() {
        return this.wasPressed('Space') || this.wasPressed('KeyW') || this.wasPressed('ArrowUp') || this._touchJustPressed('jump');
    }

    isJumpHeld() {
        return this.isHeld('Space') || this.isHeld('KeyW') || this.isHeld('ArrowUp') || this.touchState.jump;
    }

    isAttackPressed() {
        return this.wasPressed('KeyJ') || this.wasPressed('KeyZ') || this._touchJustPressed('attack');
    }

    isAttackReleased() {
        return this.wasReleased('KeyJ') || this.wasReleased('KeyZ') || this._touchJustReleased('attack');
    }

    isDashPressed() {
        return this.wasPressed('ShiftLeft') || this.wasPressed('ShiftRight') || this.wasPressed('KeyL') || this._touchJustPressed('dash');
    }

    isLanternTogglePressed() {
        return this.wasPressed('KeyQ') || this._touchJustPressed('lantern');
    }

    isPulsePressed() {
        return this.wasPressed('KeyF') || this._touchJustPressed('pulse');
    }

    isSpecialPressed() {
        return this.wasPressed('KeyK') || this.wasPressed('KeyX') || this._touchJustPressed('special');
    }

    isInteractPressed() {
        return this.wasPressed('KeyE');
    }

    isPausePressed() {
        return this.wasPressed('Escape');
    }
}
