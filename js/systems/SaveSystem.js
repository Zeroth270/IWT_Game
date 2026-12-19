const LOCAL_SAVE_KEY = 'the_last_light_save_v1';
const LOCAL_SETTINGS_KEY = 'the_last_light_settings_v1';

export class SaveSystem {
    constructor(apiClient) {
        this.api = apiClient;
    }

    saveSettings(settings) {
        localStorage.setItem(LOCAL_SETTINGS_KEY, JSON.stringify(settings));
    }

    loadSettings() {
        try {
            const raw = localStorage.getItem(LOCAL_SETTINGS_KEY);
            return raw ? JSON.parse(raw) : null;
        } catch {
            return null;
        }
    }

    hasLocalSave() {
        return Boolean(localStorage.getItem(LOCAL_SAVE_KEY));
    }

    async saveGame(progression, checkpoint) {
        const payload = progression.toPayload(checkpoint);
        localStorage.setItem(LOCAL_SAVE_KEY, JSON.stringify(payload));
        if (this.api.user) {
            try {
                await this.api.saveProgress(payload);
            } catch (err) {
                console.warn('Cloud save skipped:', err.message);
            }
        }
    }

    async loadGame(progression) {
        if (this.api.user) {
            try {
                const res = await this.api.loadProgress();
                if (res?.progress) {
                    progression.fromPayload(res.progress);
                    return res.progress;
                }
            } catch (err) {
                console.warn('Cloud load failed, falling back to local:', err.message);
            }
        }

        try {
            const raw = localStorage.getItem(LOCAL_SAVE_KEY);
            if (!raw) return null;
            const parsed = JSON.parse(raw);
            progression.fromPayload(parsed);
            return parsed;
        } catch {
            return null;
        }
    }
}
