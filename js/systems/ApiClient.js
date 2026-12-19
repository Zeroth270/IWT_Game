export class ApiClient {
    constructor(basePath = 'api') {
        this.basePath = basePath;
        this.csrfToken = null;
        this.user = null;
    }

    async _request(endpoint, method = 'GET', body = null) {
        const headers = { 'Accept': 'application/json' };
        if (body !== null) {
            headers['Content-Type'] = 'application/json';
        }
        if (this.csrfToken && method !== 'GET') {
            headers['X-CSRF-Token'] = this.csrfToken;
        }

        const res = await fetch(`${this.basePath}/${endpoint}`, {
            method,
            headers,
            credentials: 'same-origin',
            body: body !== null ? JSON.stringify(body) : undefined
        });

        const text = await res.text();
        let data;
        try {
            data = JSON.parse(text);
        } catch {
            throw new Error('Backend server unavailable or returned non-JSON response.');
        }

        if (!res.ok || !data.success) {
            throw new Error(data.error || `Request failed (${res.status})`);
        }
        return data;
    }

    async checkSession() {
        try {
            const data = await this._request('auth/session.php');
            this.csrfToken = data.csrf_token || null;
            this.user = data.authenticated ? data.user : null;
            return data;
        } catch {
            this.user = null;
            return { authenticated: false };
        }
    }

    async register(username, email, password) {
        const data = await this._request('auth/register.php', 'POST', { username, email, password });
        this.csrfToken = data.csrf_token;
        this.user = data.user;
        return data;
    }

    async login(username, password) {
        const data = await this._request('auth/login.php', 'POST', { username, password });
        this.csrfToken = data.csrf_token;
        this.user = data.user;
        return data;
    }

    async logout() {
        await this._request('auth/logout.php', 'POST', {});
        this.user = null;
    }

    async saveProgress(payload) {
        if (!this.user) return null;
        return this._request('game/save_progress.php', 'POST', payload);
    }

    async loadProgress() {
        if (!this.user) return null;
        return this._request('game/load_progress.php');
    }

    async submitScore(payload) {
        if (!this.user) return null;
        return this._request('game/submit_score.php', 'POST', payload);
    }

    async unlockAchievement(achievementId) {
        if (!this.user) return null;
        return this._request('game/unlock_achievement.php', 'POST', { achievement_id: achievementId });
    }

    async getLeaderboard() {
        return this._request('leaderboard/get_leaderboard.php');
    }
}
