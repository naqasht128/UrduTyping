// User Accounts & Typing Progress Persistence (localStorage + optional Google Identity Services)
class UserStorageManager {
    constructor() {
        this.STORAGE_KEY = 'urdu_typing_club_state_v1';
        this.state = this.loadState();
    }

    createEmptyProgress() {
        return {
            lastLessonId: null,
            completedLessons: {},
            testHistory: [],
            totalTypingSeconds: 0,
            totalCharsTyped: 0
        };
    }

    createDefaultState() {
        return {
            activeUserId: 'guest',
            googleClientId: '',
            users: {
                guest: {
                    id: 'guest',
                    name: 'مہمان صارف',
                    email: '',
                    provider: 'guest',
                    avatar: '',
                    password: '',
                    createdAt: new Date().toISOString(),
                    progress: this.createEmptyProgress()
                }
            }
        };
    }

    loadState() {
        try {
            const raw = localStorage.getItem(this.STORAGE_KEY);
            if (!raw) return this.createDefaultState();
            const parsed = JSON.parse(raw);
            if (!parsed || typeof parsed !== 'object' || !parsed.users) {
                return this.createDefaultState();
            }
            if (!parsed.users.guest) {
                parsed.users.guest = this.createDefaultState().users.guest;
            }
            if (!parsed.activeUserId || !parsed.users[parsed.activeUserId]) {
                parsed.activeUserId = 'guest';
            }
            // Ensure progress schema integrity for each user
            Object.values(parsed.users).forEach(u => {
                u.progress = Object.assign(this.createEmptyProgress(), u.progress || {});
                u.progress.completedLessons = u.progress.completedLessons || {};
                u.progress.testHistory = Array.isArray(u.progress.testHistory) ? u.progress.testHistory : [];
            });
            return parsed;
        } catch (err) {
            return this.createDefaultState();
        }
    }

    saveState() {
        try {
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.state));
        } catch (err) {
            // Ignore storage quota errors silently
        }
    }

    getCurrentUser() {
        return this.state.users[this.state.activeUserId] || this.state.users.guest;
    }

    getSavedUsers() {
        return Object.values(this.state.users).filter(u => u.id !== 'guest');
    }

    getGoogleClientId() {
        return (window.GOOGLE_CLIENT_ID || this.state.googleClientId || '').trim();
    }

    setGoogleClientId(clientId) {
        this.state.googleClientId = (clientId || '').trim();
        this.saveState();
    }

    hasGuestProgress() {
        const guest = this.state.users.guest;
        if (!guest || !guest.progress) return false;
        return Object.keys(guest.progress.completedLessons).length > 0 || guest.progress.testHistory.length > 0;
    }

    mergeProgressInto(targetUser, sourceProgress) {
        if (!sourceProgress) return;
        const tp = targetUser.progress;
        if (!tp.lastLessonId && sourceProgress.lastLessonId) {
            tp.lastLessonId = sourceProgress.lastLessonId;
        }
        tp.totalTypingSeconds += sourceProgress.totalTypingSeconds || 0;
        tp.totalCharsTyped += sourceProgress.totalCharsTyped || 0;

        Object.entries(sourceProgress.completedLessons || {}).forEach(([lessonId, rec]) => {
            const existing = tp.completedLessons[lessonId];
            if (!existing) {
                tp.completedLessons[lessonId] = { ...rec };
            } else {
                existing.bestWpm = Math.max(existing.bestWpm || 0, rec.bestWpm || 0);
                existing.bestAccuracy = Math.max(existing.bestAccuracy || 0, rec.bestAccuracy || 0);
                existing.bestStars = Math.max(existing.bestStars || 0, rec.bestStars || 0);
                existing.attempts = (existing.attempts || 0) + (rec.attempts || 0);
            }
        });

        if (Array.isArray(sourceProgress.testHistory) && sourceProgress.testHistory.length) {
            tp.testHistory = [...sourceProgress.testHistory, ...tp.testHistory].slice(0, 30);
        }
    }

    loginDirect(name, transferGuest = true) {
        const cleanName = (name || '').trim();
        if (!cleanName) return { ok: false, error: 'براہ کرم اپنا نام درج کریں۔' };

        const userId = 'direct_' + cleanName.toLowerCase().replace(/\s+/g, '_');
        if (!this.state.users[userId]) {
            this.state.users[userId] = {
                id: userId,
                name: cleanName,
                email: '',
                provider: 'direct',
                avatar: '',
                password: '',
                createdAt: new Date().toISOString(),
                progress: this.createEmptyProgress()
            };
            if (transferGuest && this.state.activeUserId === 'guest' && this.hasGuestProgress()) {
                this.mergeProgressInto(this.state.users[userId], this.state.users.guest.progress);
            }
        }
        this.state.activeUserId = userId;
        this.saveState();
        return { ok: true, user: this.getCurrentUser() };
    }

    loginWithAccount({ name, email, password, transferGuest = true }) {
        const cleanEmail = (email || '').trim().toLowerCase();
        const cleanName = (name || '').trim();
        const cleanPass = (password || '').trim();

        if (!cleanEmail || !cleanEmail.includes('@')) {
            return { ok: false, error: 'براہ کرم درست ای میل پتہ درج کریں۔' };
        }
        if (!cleanPass || cleanPass.length < 3) {
            return { ok: false, error: 'کم از کم ۳ حروف کا پاس ورڈ درج کریں۔' };
        }

        const userId = 'email_' + cleanEmail;
        const existing = this.state.users[userId];
        if (existing) {
            if (existing.password && existing.password !== cleanPass) {
                return { ok: false, error: 'پاس ورڈ درست نہیں ہے۔ دوبارہ کوشش کریں۔' };
            }
            if (cleanName) existing.name = cleanName;
        } else {
            this.state.users[userId] = {
                id: userId,
                name: cleanName || cleanEmail.split('@')[0],
                email: cleanEmail,
                provider: 'email',
                avatar: '',
                password: cleanPass,
                createdAt: new Date().toISOString(),
                progress: this.createEmptyProgress()
            };
            if (transferGuest && this.state.activeUserId === 'guest' && this.hasGuestProgress()) {
                this.mergeProgressInto(this.state.users[userId], this.state.users.guest.progress);
            }
        }

        this.state.activeUserId = userId;
        this.saveState();
        return { ok: true, user: this.getCurrentUser() };
    }

    loginWithGoogleProfile({ sub, name, email, picture, transferGuest = true }) {
        const cleanEmail = (email || '').trim().toLowerCase();
        const cleanName = (name || '').trim();
        if (!cleanEmail && !sub) {
            return { ok: false, error: 'گوگل اکاؤنٹ کی معلومات مکمل نہیں ہیں۔' };
        }

        const userId = 'google_' + (sub || cleanEmail);
        const existing = this.state.users[userId];
        if (existing) {
            if (cleanName) existing.name = cleanName;
            if (cleanEmail) existing.email = cleanEmail;
            if (picture) existing.avatar = picture;
        } else {
            this.state.users[userId] = {
                id: userId,
                name: cleanName || cleanEmail.split('@')[0],
                email: cleanEmail,
                provider: 'google',
                avatar: picture || '',
                password: '',
                createdAt: new Date().toISOString(),
                progress: this.createEmptyProgress()
            };
            if (transferGuest && this.state.activeUserId === 'guest' && this.hasGuestProgress()) {
                this.mergeProgressInto(this.state.users[userId], this.state.users.guest.progress);
            }
        }

        this.state.activeUserId = userId;
        this.saveState();
        return { ok: true, user: this.getCurrentUser() };
    }

    switchUser(userId) {
        if (this.state.users[userId]) {
            this.state.activeUserId = userId;
            this.saveState();
            return true;
        }
        return false;
    }

    logout() {
        this.state.activeUserId = 'guest';
        this.saveState();
    }

    setLastLesson(lessonId) {
        const user = this.getCurrentUser();
        user.progress.lastLessonId = lessonId;
        this.saveState();
    }

    recordPartialPractice({ lessonId, elapsedSeconds, charsTyped }) {
        const user = this.getCurrentUser();
        const p = user.progress;
        p.lastLessonId = lessonId;
        p.totalTypingSeconds += Math.max(0, elapsedSeconds || 0);
        p.totalCharsTyped += Math.max(0, charsTyped || 0);
        this.saveState();
    }

    recordLessonAttempt({ lessonId, wpm, accuracy, stars, elapsedSeconds, charsTyped }) {
        const user = this.getCurrentUser();
        const p = user.progress;
        p.lastLessonId = lessonId;
        p.totalTypingSeconds += Math.max(0, elapsedSeconds || 0);
        p.totalCharsTyped += Math.max(0, charsTyped || 0);

        const prev = p.completedLessons[lessonId];
        if (!prev) {
            p.completedLessons[lessonId] = {
                lessonId,
                bestWpm: wpm,
                bestAccuracy: accuracy,
                bestStars: stars,
                lastWpm: wpm,
                lastAccuracy: accuracy,
                lastTimeSeconds: elapsedSeconds,
                attempts: 1,
                completedAt: new Date().toISOString()
            };
        } else {
            prev.bestWpm = Math.max(prev.bestWpm || 0, wpm);
            prev.bestAccuracy = Math.max(prev.bestAccuracy || 0, accuracy);
            prev.bestStars = Math.max(prev.bestStars || 0, stars);
            prev.lastWpm = wpm;
            prev.lastAccuracy = accuracy;
            prev.lastTimeSeconds = elapsedSeconds;
            prev.attempts = (prev.attempts || 0) + 1;
            prev.completedAt = new Date().toISOString();
        }

        this.saveState();
    }

    recordTestAttempt({ passageId, passageTitle, durationSeconds, wpm, accuracy, stars, charsTyped, elapsedSeconds }) {
        const user = this.getCurrentUser();
        const p = user.progress;
        p.totalTypingSeconds += Math.max(0, elapsedSeconds || 0);
        p.totalCharsTyped += Math.max(0, charsTyped || 0);
        p.testHistory.unshift({
            passageId,
            passageTitle,
            durationSeconds,
            wpm,
            accuracy,
            stars,
            charsTyped,
            elapsedSeconds,
            completedAt: new Date().toISOString()
        });
        p.testHistory = p.testHistory.slice(0, 30);
        this.saveState();
    }

    resetCurrentUserProgress() {
        const user = this.getCurrentUser();
        user.progress = this.createEmptyProgress();
        this.saveState();
    }

    getSummary(totalLessonsCount) {
        const user = this.getCurrentUser();
        const p = user.progress;
        const completedList = Object.values(p.completedLessons || {});
        const completedCount = completedList.length;
        const completionPercent = totalLessonsCount > 0 ? Math.round((completedCount / totalLessonsCount) * 100) : 0;

        const allRecords = [
            ...completedList.map(r => ({ wpm: r.bestWpm, accuracy: r.bestAccuracy })),
            ...(p.testHistory || []).map(t => ({ wpm: t.wpm, accuracy: t.accuracy }))
        ];

        const avgAccuracy = allRecords.length
            ? Math.round(allRecords.reduce((sum, r) => sum + (r.accuracy || 0), 0) / allRecords.length)
            : 0;
        const avgWpm = allRecords.length
            ? Math.round(allRecords.reduce((sum, r) => sum + (r.wpm || 0), 0) / allRecords.length)
            : 0;
        const bestWpm = allRecords.length
            ? Math.max(...allRecords.map(r => r.wpm || 0))
            : 0;
        const totalStars = completedList.reduce((sum, r) => sum + (r.bestStars || 0), 0);

        return {
            user,
            completedCount,
            totalLessonsCount,
            completionPercent,
            avgAccuracy,
            avgWpm,
            bestWpm,
            totalStars,
            lastLessonId: p.lastLessonId,
            totalTypingSeconds: p.totalTypingSeconds || 0,
            totalCharsTyped: p.totalCharsTyped || 0,
            completedLessons: p.completedLessons,
            testHistory: p.testHistory || []
        };
    }

    static decodeJwtPayload(jwt) {
        try {
            const base64Url = jwt.split('.')[1];
            const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
            const jsonPayload = decodeURIComponent(
                atob(base64)
                    .split('')
                    .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
                    .join('')
            );
            return JSON.parse(jsonPayload);
        } catch (err) {
            return null;
        }
    }
}

window.UserStorage = new UserStorageManager();
