export class DialogueSystem {
    constructor() {
        this.box = document.getElementById('dialogue-box');
        this.speakerEl = document.getElementById('dialogue-speaker');
        this.tagEl = document.getElementById('dialogue-tag');
        this.textEl = document.getElementById('dialogue-text');
        this.queue = [];
        this.active = false;
        this.onFinish = null;

        this.box.addEventListener('click', () => this.advance());
    }

    start(entries, onFinish = null) {
        this.queue = Array.isArray(entries) ? [...entries] : [entries];
        this.onFinish = onFinish;
        this.active = true;
        this._showNext();
    }

    _showNext() {
        if (this.queue.length === 0) {
            this.close();
            return;
        }
        const entry = this.queue.shift();
        this.speakerEl.textContent = entry.speaker || 'Aren';
        this.tagEl.textContent = entry.tag || 'STORY';
        this.textEl.textContent = entry.text || '';
        this.box.classList.remove('hidden');
    }

    advance() {
        if (!this.active) return;
        this._showNext();
    }

    close() {
        this.active = false;
        this.box.classList.add('hidden');
        if (this.onFinish) {
            const cb = this.onFinish;
            this.onFinish = null;
            cb();
        }
    }
}
