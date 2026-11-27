// Main Application Logic for Urdu Typing Club
class UrduTypingApp {
    constructor() {
        this.currentLessonIndex = 0;
        this.currentLesson = LESSONS[0];
        this.targetText = "";
        this.currentIndex = 0;
        this.errorsCount = 0;
        this.totalTyped = 0;
        this.startTime = null;
        this.timerInterval = null;
        this.testCountdownInterval = null;
        this.isCompleted = false;
        this.isTypingActive = false;
        this.isShiftPressed = false;

        // Typing test state
        this.isTestMode = false;
        this.testDurationSeconds = 60;
        this.testRemainingSeconds = 60;
        this.selectedTestPassageIndex = 0;
        this.selectedStageFilter = 'all';
        this.activeAuthTab = 'direct';

        this.initDOM();
        this.refreshUserUI();
        this.renderTestSetupOptions();
        this.renderKeyboard();
        this.bindEvents();
    }

    initDOM() {
        this.dom = {
            homeView: document.getElementById('home-view'),
            playerView: document.getElementById('player-view'),
            dashboardView: document.getElementById('dashboard-view'),
            lessonsGrid: document.getElementById('lessons-grid'),
            lessonStageFilters: document.getElementById('lesson-stage-filters'),

            // Header auth & dashboard
            headerUserAvatar: document.getElementById('header-user-avatar'),
            headerUserName: document.getElementById('header-user-name'),

            // Home progress strip
            homeUserAvatar: document.getElementById('home-user-avatar'),
            homeUserGreeting: document.getElementById('home-user-greeting'),
            homeUserProviderBadge: document.getElementById('home-user-provider-badge'),
            homeStatCompleted: document.getElementById('home-stat-completed'),
            homeStatAccuracy: document.getElementById('home-stat-accuracy'),
            homeStatWpm: document.getElementById('home-stat-wpm'),
            homeStatLastLesson: document.getElementById('home-stat-last-lesson'),
            homeContinueLabel: document.getElementById('home-continue-label'),

            // Dashboard view
            dashUserAvatar: document.getElementById('dash-user-avatar'),
            dashUserName: document.getElementById('dash-user-name'),
            dashUserProvider: document.getElementById('dash-user-provider'),
            dashUserEmail: document.getElementById('dash-user-email'),
            dashLogoutBtn: document.getElementById('dash-logout-btn'),
            dashKpiCompleted: document.getElementById('dash-kpi-completed'),
            dashKpiPercent: document.getElementById('dash-kpi-percent'),
            dashProgressBar: document.getElementById('dash-progress-bar'),
            dashKpiAccuracy: document.getElementById('dash-kpi-accuracy'),
            dashKpiBestWpm: document.getElementById('dash-kpi-best-wpm'),
            dashKpiAvgWpm: document.getElementById('dash-kpi-avg-wpm'),
            dashKpiStars: document.getElementById('dash-kpi-stars'),
            dashKpiChars: document.getElementById('dash-kpi-chars'),
            dashKpiTime: document.getElementById('dash-kpi-time'),
            dashLastLessonTitle: document.getElementById('dash-last-lesson-title'),
            dashLastLessonMeta: document.getElementById('dash-last-lesson-meta'),
            dashContinueBtnText: document.getElementById('dash-continue-btn-text'),
            dashCompletedBadge: document.getElementById('dash-completed-badge'),
            dashCompletedList: document.getElementById('dash-completed-list'),
            dashTestHistory: document.getElementById('dash-test-history'),

            // Auth modal
            authModal: document.getElementById('auth-modal'),
            closeAuthModalBtn: document.getElementById('close-auth-modal-btn'),
            savedAccountsSection: document.getElementById('saved-accounts-section'),
            savedAccountsList: document.getElementById('saved-accounts-list'),
            authErrorBox: document.getElementById('auth-error-box'),
            authTransferGuestWrap: document.getElementById('auth-transfer-guest-wrap'),
            authTransferGuest: document.getElementById('auth-transfer-guest'),
            authFormDirect: document.getElementById('auth-form-direct'),
            authDirectName: document.getElementById('auth-direct-name'),
            authPanelGoogle: document.getElementById('auth-panel-google'),
            authFormGoogle: document.getElementById('auth-form-google'),
            authGoogleName: document.getElementById('auth-google-name'),
            authGoogleEmail: document.getElementById('auth-google-email'),
            googleGsiLiveWrap: document.getElementById('google-gsi-live-wrap'),
            googleGsiBtnContainer: document.getElementById('google-gsi-btn-container'),
            googleClientIdInput: document.getElementById('google-client-id-input'),
            saveGoogleClientBtn: document.getElementById('save-google-client-btn'),
            authFormAccount: document.getElementById('auth-form-account'),
            authAccName: document.getElementById('auth-acc-name'),
            authAccEmail: document.getElementById('auth-acc-email'),
            authAccPassword: document.getElementById('auth-acc-password'),
            authGuestBtn: document.getElementById('auth-guest-btn'),

            // Video step modal (kept for future videos)
            videoModal: document.getElementById('video-modal'),
            videoTitle: document.getElementById('video-title'),
            videoDuration: document.getElementById('video-duration'),
            videoTip: document.getElementById('video-tip'),
            videoProgress: document.getElementById('video-progress-bar'),
            skipVideoBtn: document.getElementById('skip-video-btn'),

            // Typing test setup modal
            testSetupModal: document.getElementById('test-setup-modal'),
            closeTestSetupBtn: document.getElementById('close-test-setup-btn'),
            testDurationOptions: document.getElementById('test-duration-options'),
            testPassageOptions: document.getElementById('test-passage-options'),
            startTestBtn: document.getElementById('start-test-btn'),

            // Player elements
            lessonTitle: document.getElementById('lesson-title'),
            textDisplay: document.getElementById('text-display'),
            statTimerBox: document.getElementById('stat-timer-box'),
            statTimerLabel: document.getElementById('stat-timer-label'),
            statTimer: document.getElementById('stat-timer'),
            wpmStat: document.getElementById('stat-wpm'),
            accuracyStat: document.getElementById('stat-accuracy'),
            progressStat: document.getElementById('stat-progress'),
            progressBar: document.getElementById('progress-bar-fill'),
            fingerGuidance: document.getElementById('finger-guidance-text'),
            fingerBadge: document.getElementById('finger-badge'),

            // Score modal
            scoreModal: document.getElementById('score-modal'),
            scoreModalTitle: document.getElementById('score-modal-title'),
            scoreModalSubtitle: document.getElementById('score-modal-subtitle'),
            finalWpm: document.getElementById('final-wpm'),
            finalAccuracy: document.getElementById('final-accuracy'),
            finalTime: document.getElementById('final-time'),
            starsContainer: document.getElementById('stars-container'),
            nextLessonBtn: document.getElementById('next-lesson-btn'),
            toolbarNextLessonBtn: document.getElementById('toolbar-next-lesson-btn'),
            stopSessionBtn: document.getElementById('stop-session-btn'),
            stopSessionLabel: document.getElementById('stop-session-label'),
            retryLessonBtn: document.getElementById('retry-lesson-btn'),
            backHomeBtn: document.getElementById('back-home-btn'),

            // Keyboard
            keyboardContainer: document.getElementById('virtual-keyboard')
        };
    }

    renderLessonCards() {
        const summary = UserStorage.getSummary(LESSONS.length);
        this.dom.lessonsGrid.innerHTML = '';
        LESSONS.forEach((lesson, index) => {
            if (this.selectedStageFilter !== 'all' && lesson.stage !== this.selectedStageFilter) {
                return;
            }
            const card = document.createElement('div');
            const isFinal = index === LESSONS.length - 1;
            const record = summary.completedLessons[lesson.id];
            const isLast = summary.lastLessonId === lesson.id;
            const earnedStars = record ? (record.bestStars || 0) : 0;

            card.className = `bg-white/85 backdrop-blur rounded-2xl p-6 shadow-sm border ${record ? 'border-emerald-300/80' : (isLast ? 'border-blue-400 ring-2 ring-blue-100' : (isFinal ? 'border-indigo-300 ring-1 ring-indigo-200' : 'border-slate-200/80'))} hover:shadow-xl hover:border-blue-300 transition-all cursor-pointer flex flex-col justify-between group`;

            const visibleLetters = lesson.letters.filter(l => l.trim());
            const displayedLetters = visibleLetters.slice(0, 8);
            const extraCount = visibleLetters.length - displayedLetters.length;

            const starsMarkup = Array.from({ length: 5 }, (_, i) => `
                <span class="${i < earnedStars ? 'text-amber-400' : 'text-slate-300'}">★</span>
            `).join('');

            card.innerHTML = `
                <div>
                    <div class="flex items-center justify-between mb-3 gap-2">
                        <div class="flex items-center gap-2">
                            <span class="w-10 h-10 rounded-full ${record ? 'bg-emerald-600 text-white' : (isFinal ? 'bg-indigo-600 text-white' : 'bg-blue-100 text-blue-700')} font-bold flex items-center justify-center text-lg">
                                ${record ? '✓' : index + 1}
                            </span>
                            ${record ? `<span class="px-2 py-0.5 rounded-lg bg-emerald-50 text-emerald-700 text-[11px] font-bold border border-emerald-200 font-mono">${record.bestWpm} WPM • ${record.bestAccuracy}%</span>` : ''}
                            ${!record && isLast ? `<span class="px-2 py-0.5 rounded-lg bg-blue-50 text-blue-700 text-[11px] font-bold border border-blue-200">آخری سبق</span>` : ''}
                        </div>
                        <div class="flex text-sm gap-0.5">
                            ${starsMarkup}
                        </div>
                    </div>
                    <h3 class="text-2xl font-bold text-slate-800 urdu-nastaliq mb-2 leading-[2] group-hover:text-blue-600 transition-colors">
                        ${lesson.title}
                    </h3>
                    <p class="text-sm text-slate-500 mb-4 font-medium leading-[1.9]">
                        ${lesson.subtitle}
                    </p>
                    <div class="flex flex-wrap gap-2 mb-4">
                        ${displayedLetters.map(letter => `
                            <span class="inline-block px-3 py-1 bg-slate-100 rounded-lg text-lg urdu-nastaliq text-slate-700 font-bold border border-slate-200">
                                ${letter}
                            </span>
                        `).join('')}
                        ${extraCount > 0 ? `<span class="inline-flex items-center px-2.5 py-1 bg-indigo-50 text-indigo-700 rounded-lg text-xs font-bold border border-indigo-200">+${extraCount} مزید</span>` : ''}
                    </div>
                </div>
                <button class="w-full py-2.5 px-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl font-bold shadow-md shadow-blue-500/20 flex items-center justify-center gap-2 transition-all">
                    <span>${record ? 'دوبارہ مشق کریں' : 'سبق شروع کریں'}</span>
                    <svg class="w-5 h-5 rtl:rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>
                </button>
            `;

            card.addEventListener('click', () => {
                this.selectLesson(index);
            });

            this.dom.lessonsGrid.appendChild(card);
        });
    }

    renderTestSetupOptions() {
        if (!this.dom.testPassageOptions || typeof TYPING_TEST_PASSAGES === 'undefined') return;
        this.dom.testPassageOptions.innerHTML = '';

        TYPING_TEST_PASSAGES.forEach((passage, idx) => {
            const isSelected = idx === this.selectedTestPassageIndex;
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = `w-full text-right p-3.5 rounded-xl border transition-all ${isSelected ? 'border-2 border-blue-600 bg-blue-50/70' : 'border-slate-200 bg-slate-50 hover:border-blue-300'}`;
            btn.innerHTML = `
                <div class="font-bold text-slate-800 urdu-nastaliq text-base">${passage.title}</div>
                <div class="text-xs text-slate-500 truncate mt-1 urdu-nastaliq">${passage.text}</div>
            `;
            btn.addEventListener('click', () => {
                this.selectedTestPassageIndex = idx;
                this.renderTestSetupOptions();
            });
            this.dom.testPassageOptions.appendChild(btn);
        });
    }

    renderKeyboard() {
        // Keyboard physical rows definition
        const rows = [
            [
                { char: '`', label: '`', shiftLabel: '~', code: 'Backquote', width: 'w-12 sm:w-14' },
                { char: '1', label: '۱', shiftLabel: '!', code: 'Digit1', width: 'w-12 sm:w-14' },
                { char: '2', label: '۲', shiftLabel: '@', code: 'Digit2', width: 'w-12 sm:w-14' },
                { char: '3', label: '۳', shiftLabel: '#', code: 'Digit3', width: 'w-12 sm:w-14' },
                { char: '4', label: '۴', shiftLabel: '$', code: 'Digit4', width: 'w-12 sm:w-14' },
                { char: '5', label: '۵', shiftLabel: '٪', code: 'Digit5', width: 'w-12 sm:w-14' },
                { char: '6', label: '۶', shiftLabel: '^', code: 'Digit6', width: 'w-12 sm:w-14' },
                { char: '7', label: '۷', shiftLabel: '&', code: 'Digit7', width: 'w-12 sm:w-14' },
                { char: '8', label: '۸', shiftLabel: '*', code: 'Digit8', width: 'w-12 sm:w-14' },
                { char: '9', label: '۹', shiftLabel: '(', code: 'Digit9', width: 'w-12 sm:w-14' },
                { char: '0', label: '۰', shiftLabel: ')', code: 'Digit0', width: 'w-12 sm:w-14' },
                { char: '-', label: '-', shiftLabel: '_', code: 'Minus', width: 'w-12 sm:w-14' },
                { char: '=', label: '=', shiftLabel: '+', code: 'Equal', width: 'w-12 sm:w-14' },
                { char: 'Backspace', label: 'Backspace', code: 'Backspace', width: 'w-20 sm:w-24', special: true }
            ],
            [
                { char: 'Tab', label: 'Tab', code: 'Tab', width: 'w-14 sm:w-16', special: true },
                { char: 'q', label: 'ق', shiftLabel: 'ْ', code: 'KeyQ', finger: 'l-pinky' },
                { char: 'w', label: 'و', shiftLabel: 'ّ', code: 'KeyW', finger: 'l-ring' },
                { char: 'e', label: 'ع', shiftLabel: 'ٰ', code: 'KeyE', finger: 'l-middle' },
                { char: 'r', label: 'ر', shiftLabel: 'ڑ', code: 'KeyR', finger: 'l-index' },
                { char: 't', label: 'ت', shiftLabel: 'ٹ', code: 'KeyT', finger: 'l-index' },
                { char: 'y', label: 'ے', shiftLabel: 'ئے', code: 'KeyY', finger: 'r-index' },
                { char: 'u', label: 'ء', shiftLabel: 'ئ', code: 'KeyU', finger: 'r-index' },
                { char: 'i', label: 'ی', shiftLabel: 'ي', code: 'KeyI', finger: 'r-middle' },
                { char: 'o', label: 'ہ', shiftLabel: 'ۃ', code: 'KeyO', finger: 'r-ring' },
                { char: 'p', label: 'پ', shiftLabel: 'ُ', code: 'KeyP', finger: 'r-pinky' },
                { char: '[', label: ']', shiftLabel: '}', code: 'BracketLeft', finger: 'r-pinky' },
                { char: ']', label: '[', shiftLabel: '{', code: 'BracketRight', finger: 'r-pinky' },
                { char: '\\', label: '\\', shiftLabel: '|', code: 'Backslash', width: 'w-12 sm:w-16', finger: 'r-pinky' }
            ],
            [
                { char: 'CapsLock', label: 'Caps Lock', code: 'CapsLock', width: 'w-16 sm:w-20', special: true },
                { char: 'a', label: 'ا', shiftLabel: 'آ', code: 'KeyA', finger: 'l-pinky' },
                { char: 's', label: 'س', shiftLabel: 'ص', code: 'KeyS', finger: 'l-ring' },
                { char: 'd', label: 'د', shiftLabel: 'ڈ', code: 'KeyD', finger: 'l-middle' },
                { char: 'f', label: 'ف', shiftLabel: 'ؒ', code: 'KeyF', finger: 'l-index' },
                { char: 'g', label: 'گ', shiftLabel: 'غ', code: 'KeyG', finger: 'l-index' },
                { char: 'h', label: 'ھ', shiftLabel: 'ح', code: 'KeyH', finger: 'r-index' },
                { char: 'j', label: 'ج', shiftLabel: 'ض', code: 'KeyJ', finger: 'r-index' },
                { char: 'k', label: 'ک', shiftLabel: 'خ', code: 'KeyK', finger: 'r-middle' },
                { char: 'l', label: 'ل', shiftLabel: 'اً', code: 'KeyL', finger: 'r-ring' },
                { char: ';', label: '؛', shiftLabel: ':', code: 'Semicolon', finger: 'r-pinky' },
                { char: "'", label: '’', shiftLabel: '”', code: 'Quote', finger: 'r-pinky' },
                { char: 'Enter', label: 'Enter', code: 'Enter', width: 'w-20 sm:w-24', special: true }
            ],
            [
                { char: 'ShiftLeft', label: 'Shift', code: 'ShiftLeft', width: 'w-24 sm:w-28', special: true },
                { char: 'z', label: 'ز', shiftLabel: 'ذ', code: 'KeyZ', finger: 'l-pinky' },
                { char: 'x', label: 'ش', shiftLabel: 'ژ', code: 'KeyX', finger: 'l-ring' },
                { char: 'c', label: 'چ', shiftLabel: 'ث', code: 'KeyC', finger: 'l-middle' },
                { char: 'v', label: 'ط', shiftLabel: 'ظ', code: 'KeyV', finger: 'l-index' },
                { char: 'b', label: 'ب', shiftLabel: 'ؓ', code: 'KeyB', finger: 'l-index' },
                { char: 'n', label: 'ن', shiftLabel: 'ں', code: 'KeyN', finger: 'r-index' },
                { char: 'm', label: 'م', shiftLabel: 'ؔ', code: 'KeyM', finger: 'r-index' },
                { char: ',', label: '،', shiftLabel: 'ِ', code: 'Comma', finger: 'r-middle' },
                { char: '.', label: '۔', shiftLabel: 'َ', code: 'Period', finger: 'r-ring' },
                { char: '/', label: '/', shiftLabel: '؟', code: 'Slash', finger: 'r-pinky' },
                { char: 'ShiftRight', label: 'Shift', code: 'ShiftRight', width: 'w-24 sm:w-28', special: true }
            ],
            [
                { char: 'ControlLeft', label: 'Ctrl', code: 'ControlLeft', width: 'w-14 sm:w-16', special: true },
                { char: 'AltLeft', label: 'Alt', code: 'AltLeft', width: 'w-14 sm:w-16', special: true },
                { char: ' ', label: 'سپیس (Space)', code: 'Space', width: 'flex-1 max-w-md', finger: 'thumb' },
                { char: 'AltRight', label: 'Alt', code: 'AltRight', width: 'w-14 sm:w-16', special: true },
                { char: 'ControlRight', label: 'Ctrl', code: 'ControlRight', width: 'w-14 sm:w-16', special: true }
            ]
        ];

        this.dom.keyboardContainer.innerHTML = '';
        rows.forEach(row => {
            const rowEl = document.createElement('div');
            rowEl.className = "flex gap-1.5 justify-center w-full";

            row.forEach(key => {
                const keyEl = document.createElement('div');
                const widthClass = key.width || 'w-12 sm:w-14';
                const fingerBorder = key.finger ? `finger-${key.finger}` : '';

                keyEl.className = `key-cap h-16 bg-white rounded-lg border border-slate-300 flex flex-col justify-between px-1.5 py-1 cursor-pointer select-none relative overflow-hidden ${widthClass} ${fingerBorder}`;
                keyEl.setAttribute('data-code', key.code);

                if (key.special) {
                    keyEl.classList.add('bg-slate-100', 'text-slate-500', 'text-xs', 'font-medium', 'items-center', 'justify-center');
                    keyEl.innerHTML = `<span>${key.label}</span>`;
                } else if (key.code === 'Space') {
                    keyEl.classList.add('items-center', 'justify-center');
                    keyEl.innerHTML = `<div class="key-main-label text-base text-slate-800 font-bold">${key.label}</div>`;
                } else {
                    const latin = key.char.toUpperCase();
                    keyEl.innerHTML = `
                        <div class="flex items-start justify-between w-full leading-none">
                            <span class="text-[10px] text-slate-400 font-mono leading-none">${latin}</span>
                            ${key.shiftLabel ? `<span class="key-shift-label text-xs text-blue-600 font-bold" dir="rtl">${key.shiftLabel}</span>` : ''}
                        </div>
                        <div class="key-main-label w-full text-left pl-0.5 text-lg text-slate-800 font-bold pb-0.5" dir="rtl">
                            ${key.label}
                        </div>
                    `;
                }

                rowEl.appendChild(keyEl);
            });

            this.dom.keyboardContainer.appendChild(rowEl);
        });
    }

    selectLesson(index) {
        this.isTestMode = false;
        this.currentLessonIndex = index;
        this.currentLesson = LESSONS[index];
        this.targetText = this.currentLesson.text;
        UserStorage.setLastLesson(this.currentLesson.id);
        this.refreshUserUI();

        // Start lesson directly without video preview modal for now
        this.startLesson();
    }

    openTestSetup() {
        this.isTypingActive = false;
        this.clearTimers();
        this.renderTestSetupOptions();
        this.dom.scoreModal.classList.add('hidden');
        this.dom.testSetupModal.classList.remove('hidden');
    }

    closeTestSetup() {
        this.dom.testSetupModal.classList.add('hidden');
    }

    startTypingTest() {
        const passage = TYPING_TEST_PASSAGES[this.selectedTestPassageIndex] || TYPING_TEST_PASSAGES[0];
        this.isTestMode = true;
        this.targetText = passage.text;
        this.testRemainingSeconds = this.testDurationSeconds;

        this.dom.testSetupModal.classList.add('hidden');
        this.dom.videoModal.classList.add('hidden');
        this.dom.homeView.classList.add('hidden');
        if (this.dom.dashboardView) this.dom.dashboardView.classList.add('hidden');
        this.dom.playerView.classList.remove('hidden');
        this.dom.scoreModal.classList.add('hidden');

        this.dom.lessonTitle.textContent = `ٹائپنگ ٹیسٹ: ${passage.title}`;
        this.dom.statTimerBox.classList.remove('hidden');
        if (this.dom.statTimerLabel) this.dom.statTimerLabel.textContent = 'باقی وقت';
        if (this.dom.stopSessionLabel) this.dom.stopSessionLabel.textContent = 'ٹیسٹ روکیں';
        if (this.dom.toolbarNextLessonBtn) this.dom.toolbarNextLessonBtn.classList.add('hidden');
        this.updateTimerDisplay();

        this.resetSessionState();
    }

    showVideoModal() {
        this.dom.videoTitle.textContent = this.currentLesson.videoTitle || '';
        this.dom.videoDuration.textContent = this.currentLesson.videoDuration || '';
        this.dom.videoTip.textContent = this.currentLesson.videoTip || '';
        this.dom.videoProgress.style.width = '0%';
        this.dom.videoModal.classList.remove('hidden');

        let progress = 0;
        if (this.videoTimer) clearInterval(this.videoTimer);

        this.videoTimer = setInterval(() => {
            progress += 1.5;
            this.dom.videoProgress.style.width = `${Math.min(progress, 100)}%`;
            if (progress >= 100) {
                clearInterval(this.videoTimer);
                setTimeout(() => this.startLesson(), 400);
            }
        }, 100);
    }

    skipVideo() {
        if (this.videoTimer) clearInterval(this.videoTimer);
        this.startLesson();
    }

    startLesson() {
        this.isTestMode = false;
        this.dom.videoModal.classList.add('hidden');
        this.dom.testSetupModal.classList.add('hidden');
        this.dom.homeView.classList.add('hidden');
        if (this.dom.dashboardView) this.dom.dashboardView.classList.add('hidden');
        this.dom.playerView.classList.remove('hidden');
        this.dom.scoreModal.classList.add('hidden');

        this.dom.lessonTitle.textContent = this.currentLesson.title;
        this.dom.statTimerBox.classList.remove('hidden');
        if (this.dom.statTimerLabel) this.dom.statTimerLabel.textContent = 'وقت';
        if (this.dom.statTimer) this.dom.statTimer.textContent = '00:00';
        if (this.dom.stopSessionLabel) this.dom.stopSessionLabel.textContent = 'روکیں';
        if (this.dom.toolbarNextLessonBtn) {
            this.dom.toolbarNextLessonBtn.classList.toggle('hidden', this.currentLessonIndex + 1 >= LESSONS.length);
        }

        this.resetSessionState();
    }

    resetSessionState() {
        this.currentIndex = 0;
        this.errorsCount = 0;
        this.totalTyped = 0;
        this.startTime = null;
        this.isCompleted = false;
        this.isTypingActive = true;

        this.clearTimers();

        if (this.dom.textDisplay && this.dom.textDisplay.parentElement) {
            this.dom.textDisplay.parentElement.scrollTop = 0;
        }
        this.renderTextDisplay();
        this.updateStats();
        this.highlightNextKey();
    }

    clearTimers() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
        if (this.testCountdownInterval) {
            clearInterval(this.testCountdownInterval);
            this.testCountdownInterval = null;
        }
    }

    formatSeconds(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = Math.max(0, seconds % 60);
        return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    }

    updateTimerDisplay() {
        if (this.dom.statTimer) {
            this.dom.statTimer.textContent = this.formatSeconds(this.testRemainingSeconds);
        }
    }

    renderTextDisplay() {
        const chars = Array.from(this.targetText);
        this.dom.textDisplay.innerHTML = '';

        chars.forEach((char, idx) => {
            const span = document.createElement('span');
            span.id = `char-${idx}`;
            const baseClass = 'urdu-text urdu-char text-3xl md:text-4xl ';
            span.className = baseClass + (idx === 0 ? 'char-current' : 'char-pending');

            if (char === ' ') {
                span.textContent = ' ';
                span.classList.add('space-char');
            } else {
                span.textContent = char;
            }

            this.dom.textDisplay.appendChild(span);
        });
    }

    handleInput(inputChar) {
        if (!this.isTypingActive || this.isCompleted) return;

        if (!this.startTime) {
            this.startTime = Date.now();
            this.timerInterval = setInterval(() => this.updateStats(), 500);

            if (this.isTestMode) {
                this.testCountdownInterval = setInterval(() => {
                    this.testRemainingSeconds--;
                    this.updateTimerDisplay();
                    if (this.testRemainingSeconds <= 0) {
                        this.finishLesson();
                    }
                }, 1000);
            }
        }

        const expectedChar = this.targetText[this.currentIndex];
        const isMultiMatch = inputChar.length > 1 && this.targetText.startsWith(inputChar, this.currentIndex);
        const currentCharEl = document.getElementById(`char-${this.currentIndex}`);
        const baseClass = 'urdu-text urdu-char text-3xl md:text-4xl ';

        this.totalTyped++;

        if (inputChar === expectedChar || isMultiMatch) {
            const matchedLen = isMultiMatch ? inputChar.length : 1;
            window.soundFx.playClick();

            for (let i = 0; i < matchedLen; i++) {
                const el = document.getElementById(`char-${this.currentIndex + i}`);
                if (el) {
                    const spaceClass = el.classList.contains('space-char') ? ' space-char' : '';
                    el.className = baseClass + 'char-correct' + spaceClass;
                }
            }

            this.currentIndex += matchedLen;

            if (this.currentIndex < this.targetText.length) {
                const nextCharEl = document.getElementById(`char-${this.currentIndex}`);
                if (nextCharEl) {
                    const spaceClass = nextCharEl.classList.contains('space-char') ? ' space-char' : '';
                    nextCharEl.className = baseClass + 'char-current' + spaceClass;
                    const box = this.dom.textDisplay.parentElement;
                    if (box) {
                        const targetTop = nextCharEl.offsetTop - (box.clientHeight / 2) + (nextCharEl.offsetHeight / 2);
                        box.scrollTo({ top: Math.max(0, targetTop), behavior: 'smooth' });
                    }
                }
            } else {
                this.finishLesson();
                return;
            }
        } else {
            window.soundFx.playError();
            this.errorsCount++;
            if (currentCharEl) {
                currentCharEl.classList.remove('char-current');
                currentCharEl.classList.add('char-incorrect');
                setTimeout(() => {
                    if (!this.isCompleted && this.currentIndex < this.targetText.length) {
                        const spaceClass = currentCharEl.classList.contains('space-char') ? ' space-char' : '';
                        currentCharEl.className = baseClass + 'char-current' + spaceClass;
                    }
                }, 300);
            }
        }

        this.updateStats();
        this.highlightNextKey();
    }

    highlightNextKey() {
        // Clear previous highlights
        document.querySelectorAll('.key-target').forEach(el => el.classList.remove('key-target'));

        if (this.currentIndex >= this.targetText.length) return;

        const twoChar = this.targetText.slice(this.currentIndex, this.currentIndex + 2);
        const nextChar = this.targetText[this.currentIndex];
        const keyInfo = PhoneticData.URDU_TO_KEY[twoChar] || PhoneticData.URDU_TO_KEY[nextChar];
        const displayChar = PhoneticData.URDU_TO_KEY[twoChar] ? twoChar : nextChar;

        if (keyInfo) {
            const targetEl = document.querySelector(`[data-code="${keyInfo.code}"]`);
            if (targetEl) targetEl.classList.add('key-target');

            // If shift required, highlight shift key too
            if (keyInfo.shift) {
                const shiftEl = document.querySelector(`[data-code="ShiftLeft"]`);
                if (shiftEl) shiftEl.classList.add('key-target');
            }

            // Finger guide instruction
            if (keyInfo.finger && PhoneticData.FINGER_INFO[keyInfo.finger]) {
                const fInfo = PhoneticData.FINGER_INFO[keyInfo.finger];
                this.dom.fingerGuidance.textContent = `انگلی: ${fInfo.urdu} (حرف: ${displayChar === ' ' ? 'سپیس' : displayChar})`;
                this.dom.fingerBadge.className = `w-3 h-3 rounded-full ${fInfo.color}`;
            } else {
                this.dom.fingerGuidance.textContent = `ٹائپ کریں: ${displayChar}${keyInfo.shift ? ' (Shift کے ساتھ)' : ''}`;
                this.dom.fingerBadge.className = 'w-3 h-3 rounded-full bg-blue-500';
            }
        } else {
            this.dom.fingerGuidance.textContent = `ٹائپ کریں: ${nextChar}`;
        }
    }

    updateStats() {
        if (!this.startTime) {
            this.dom.wpmStat.textContent = '0';
            this.dom.accuracyStat.textContent = '100%';
            this.dom.progressStat.textContent = '0%';
            this.dom.progressBar.style.width = '0%';
            return;
        }

        const elapsedMinutes = (Date.now() - this.startTime) / 60000;
        const wordsTyped = (this.currentIndex) / 5;
        const wpm = elapsedMinutes > 0 ? Math.round(wordsTyped / elapsedMinutes) : 0;

        const accuracy = this.totalTyped > 0
            ? Math.max(0, Math.round(((this.totalTyped - this.errorsCount) / this.totalTyped) * 100))
            : 100;

        const progress = Math.round((this.currentIndex / this.targetText.length) * 100);

        this.dom.wpmStat.textContent = `${wpm}`;
        this.dom.accuracyStat.textContent = `${accuracy}%`;
        this.dom.progressStat.textContent = `${progress}%`;
        this.dom.progressBar.style.width = `${progress}%`;
        if (!this.isTestMode && this.dom.statTimer) {
            this.dom.statTimer.textContent = this.formatSeconds(Math.floor((Date.now() - this.startTime) / 1000));
        }
    }

    stopSession() {
        if (this.isCompleted) return;
        this.finishLesson(true);
    }

    finishLesson(stoppedEarly = false) {
        this.isCompleted = true;
        this.isTypingActive = false;
        this.clearTimers();

        if (!stoppedEarly) {
            window.soundFx.playSuccess();
        }

        const elapsedSeconds = this.isTestMode && this.testRemainingSeconds <= 0
            ? this.testDurationSeconds
            : (this.startTime ? Math.max(1, Math.round((Date.now() - this.startTime) / 1000)) : 0);

        const accuracy = this.totalTyped > 0
            ? Math.max(0, Math.round(((this.totalTyped - this.errorsCount) / this.totalTyped) * 100))
            : 100;
        const wordsTyped = (this.currentIndex) / 5;
        const wpm = (elapsedSeconds > 0) ? Math.round((wordsTyped / (elapsedSeconds / 60))) : 0;
        const progress = this.targetText.length > 0 ? Math.round((this.currentIndex / this.targetText.length) * 100) : 0;

        this.dom.finalWpm.textContent = `${wpm}`;
        this.dom.finalAccuracy.textContent = `${accuracy}%`;
        this.dom.finalTime.textContent = `${elapsedSeconds} سیکنڈ`;

        if (this.isTestMode) {
            this.dom.scoreModalTitle.textContent = stoppedEarly ? 'ٹائپنگ ٹیسٹ روک دیا گیا' : 'ٹائپنگ ٹیسٹ مکمل ہوا!';
            this.dom.scoreModalSubtitle.textContent = `آپ نے ${this.currentIndex} حروف درست ٹائپ کیے`;
            this.dom.nextLessonBtn.textContent = 'نیا ٹیسٹ منتخب کریں ⏱️';
            this.dom.retryLessonBtn.textContent = 'دوبارہ ٹیسٹ دیں 🔄';
        } else {
            this.dom.scoreModalTitle.textContent = stoppedEarly ? 'مشق روک دی گئی' : 'شاباش! سبق مکمل ہوا';
            this.dom.scoreModalSubtitle.textContent = stoppedEarly
                ? `آپ نے ${progress}% مشق مکمل کی (${this.currentIndex} حروف)`
                : 'آپ کی کارکردگی کا خلاصہ';
            this.dom.nextLessonBtn.textContent = (this.currentLessonIndex + 1 < LESSONS.length)
                ? 'اگلا سبق کھیلیں 🚀'
                : 'اب ٹائپنگ ٹیسٹ دیں ⏱️';
            this.dom.retryLessonBtn.textContent = 'دوبارہ کوشش کریں 🔄';
        }

        // Calculate stars
        let starCount = 0;
        if (this.currentIndex > 0) {
            starCount = 3;
            if (accuracy >= 98 && wpm >= 25) starCount = 5;
            else if (accuracy >= 94 && wpm >= 18) starCount = 4;
            else if (accuracy < 85) starCount = 2;
        }

        this.dom.starsContainer.innerHTML = Array.from({ length: 5 }, (_, i) => `
            <span class="text-3xl ${i < starCount ? 'text-amber-400 drop-shadow' : 'text-slate-300'}">★</span>
        `).join('');

        // Persist user progress
        if (this.isTestMode) {
            if (this.currentIndex > 0) {
                const passage = TYPING_TEST_PASSAGES[this.selectedTestPassageIndex] || TYPING_TEST_PASSAGES[0];
                UserStorage.recordTestAttempt({
                    passageId: passage.id,
                    passageTitle: passage.title,
                    durationSeconds: this.testDurationSeconds,
                    wpm,
                    accuracy,
                    stars: starCount,
                    charsTyped: this.currentIndex,
                    elapsedSeconds
                });
            }
        } else if (stoppedEarly) {
            if (this.currentIndex > 0) {
                UserStorage.recordPartialPractice({
                    lessonId: this.currentLesson.id,
                    elapsedSeconds,
                    charsTyped: this.currentIndex
                });
            }
        } else {
            UserStorage.recordLessonAttempt({
                lessonId: this.currentLesson.id,
                wpm,
                accuracy,
                stars: starCount,
                elapsedSeconds,
                charsTyped: this.currentIndex
            });
        }
        this.refreshUserUI();

        this.dom.scoreModal.classList.remove('hidden');
    }

    bindEvents() {
        // Stage filter buttons
        if (this.dom.lessonStageFilters) {
            this.dom.lessonStageFilters.querySelectorAll('.stage-filter-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    this.selectedStageFilter = btn.getAttribute('data-stage');
                    this.dom.lessonStageFilters.querySelectorAll('.stage-filter-btn').forEach(b => {
                        b.className = 'stage-filter-btn whitespace-nowrap shrink-0 px-4 sm:px-5 py-2 rounded-xl text-sm sm:text-base font-bold bg-white text-slate-700 border border-slate-200 hover:border-blue-400 hover:text-blue-600 leading-[1.8] transition-all';
                    });
                    btn.className = 'stage-filter-btn whitespace-nowrap shrink-0 px-4 sm:px-5 py-2 rounded-xl text-sm sm:text-base font-bold bg-blue-600 text-white shadow-md shadow-blue-500/20 leading-[1.8] transition-all';
                    this.renderLessonCards();
                });
            });
        }

        // Skip video button
        if (this.dom.skipVideoBtn) {
            this.dom.skipVideoBtn.addEventListener('click', () => this.skipVideo());
        }

        // Typing test setup modal events
        if (this.dom.closeTestSetupBtn) {
            this.dom.closeTestSetupBtn.addEventListener('click', () => this.closeTestSetup());
        }
        if (this.dom.testDurationOptions) {
            this.dom.testDurationOptions.querySelectorAll('.test-duration-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    this.testDurationSeconds = parseInt(btn.getAttribute('data-duration'), 10);
                    this.dom.testDurationOptions.querySelectorAll('.test-duration-btn').forEach(b => {
                        b.className = 'test-duration-btn py-2.5 px-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 hover:border-blue-300 font-bold text-sm transition-all';
                    });
                    btn.className = 'test-duration-btn py-2.5 px-3 rounded-xl border-2 border-blue-600 bg-blue-50 text-blue-700 font-bold text-sm transition-all';
                });
            });
        }
        if (this.dom.startTestBtn) {
            this.dom.startTestBtn.addEventListener('click', () => this.startTypingTest());
        }

        // Modal actions
        this.dom.nextLessonBtn.addEventListener('click', () => {
            if (this.isTestMode) {
                this.openTestSetup();
            } else if (this.currentLessonIndex + 1 < LESSONS.length) {
                this.selectLesson(this.currentLessonIndex + 1);
            } else {
                this.openTestSetup();
            }
        });

        this.dom.retryLessonBtn.addEventListener('click', () => {
            if (this.isTestMode) {
                this.startTypingTest();
            } else {
                this.startLesson();
            }
        });

        this.dom.backHomeBtn.addEventListener('click', (e) => {
            e.currentTarget.blur();
            this.returnHome();
        });

        if (this.dom.stopSessionBtn) {
            this.dom.stopSessionBtn.addEventListener('click', (e) => {
                e.currentTarget.blur();
                this.stopSession();
            });
        }

        if (this.dom.toolbarNextLessonBtn) {
            this.dom.toolbarNextLessonBtn.addEventListener('click', (e) => {
                e.currentTarget.blur();
                if (this.currentLessonIndex + 1 < LESSONS.length) {
                    this.selectLesson(this.currentLessonIndex + 1);
                }
            });
        }

        // Auth modal events
        if (this.dom.closeAuthModalBtn) {
            this.dom.closeAuthModalBtn.addEventListener('click', () => this.closeAuthModal());
        }
        if (this.dom.authGuestBtn) {
            this.dom.authGuestBtn.addEventListener('click', () => {
                UserStorage.logout();
                this.closeAuthModal();
                this.refreshUserUI();
            });
        }
        document.querySelectorAll('.auth-tab-btn').forEach(btn => {
            btn.addEventListener('click', () => this.switchAuthTab(btn.getAttribute('data-auth-tab')));
        });
        if (this.dom.authFormDirect) {
            this.dom.authFormDirect.addEventListener('submit', (e) => {
                e.preventDefault();
                const transfer = this.dom.authTransferGuest ? this.dom.authTransferGuest.checked : true;
                const res = UserStorage.loginDirect(this.dom.authDirectName.value, transfer);
                if (!res.ok) return this.showAuthError(res.error);
                this.dom.authDirectName.value = '';
                this.closeAuthModal();
                this.refreshUserUI();
            });
        }
        if (this.dom.authFormGoogle) {
            this.dom.authFormGoogle.addEventListener('submit', (e) => {
                e.preventDefault();
                const transfer = this.dom.authTransferGuest ? this.dom.authTransferGuest.checked : true;
                const res = UserStorage.loginWithGoogleProfile({
                    name: this.dom.authGoogleName.value,
                    email: this.dom.authGoogleEmail.value,
                    transferGuest: transfer
                });
                if (!res.ok) return this.showAuthError(res.error);
                this.dom.authGoogleName.value = '';
                this.dom.authGoogleEmail.value = '';
                this.closeAuthModal();
                this.refreshUserUI();
            });
        }
        if (this.dom.saveGoogleClientBtn) {
            this.dom.saveGoogleClientBtn.addEventListener('click', () => {
                UserStorage.setGoogleClientId(this.dom.googleClientIdInput.value);
                this.initGoogleSignIn();
            });
        }
        if (this.dom.authFormAccount) {
            this.dom.authFormAccount.addEventListener('submit', (e) => {
                e.preventDefault();
                const transfer = this.dom.authTransferGuest ? this.dom.authTransferGuest.checked : true;
                const res = UserStorage.loginWithAccount({
                    name: this.dom.authAccName.value,
                    email: this.dom.authAccEmail.value,
                    password: this.dom.authAccPassword.value,
                    transferGuest: transfer
                });
                if (!res.ok) return this.showAuthError(res.error);
                this.dom.authAccName.value = '';
                this.dom.authAccEmail.value = '';
                this.dom.authAccPassword.value = '';
                this.closeAuthModal();
                this.refreshUserUI();
            });
        }

        // Physical Keyboard listener
        window.addEventListener('keydown', (e) => {
            if (!this.isTypingActive) return;
            if (e.ctrlKey || e.metaKey || e.altKey) return;

            // Handle modifier tracking
            if (e.key === 'Shift') {
                this.isShiftPressed = true;
                return;
            }

            // Visual press effect on virtual keyboard
            const keyEl = document.querySelector(`[data-code="${e.code}"]`);
            if (keyEl) {
                keyEl.classList.add('key-pressed');
            }

            // Prevent browser back/focus change on Backspace/Tab
            if (e.key === 'Backspace' || e.key === 'Tab') {
                e.preventDefault();
            }

            // Phonetic translation
            let charToType = null;
            const keyStr = e.key;

            // Direct match if user already has Urdu keyboard enabled in OS
            if (/[\u0600-\u06FF]/.test(keyStr)) {
                charToType = keyStr;
            } else if (keyStr === ' ') {
                charToType = ' ';
            } else {
                // Prefer physical e.code mapping so shifted symbols/numbers map accurately
                const codeInfo = PhoneticData.CODE_TO_PHONETIC[e.code];
                if (codeInfo) {
                    charToType = e.shiftKey ? codeInfo.shift : codeInfo.normal;
                } else {
                    const lowerKey = keyStr.toLowerCase();
                    const mapInfo = PhoneticData.PHONETIC_MAP[lowerKey] || PhoneticData.PHONETIC_MAP[keyStr];
                    if (mapInfo) {
                        charToType = e.shiftKey ? mapInfo.shift : mapInfo.normal;
                    }
                }
            }

            if (charToType) {
                e.preventDefault();
                this.handleInput(charToType);
            }
        });

        window.addEventListener('keyup', (e) => {
            if (e.key === 'Shift') {
                this.isShiftPressed = false;
            }
            const keyEl = document.querySelector(`[data-code="${e.code}"]`);
            if (keyEl) {
                keyEl.classList.remove('key-pressed');
            }
        });
    }

    getProviderLabel(provider) {
        if (provider === 'google') return 'Google اکاؤنٹ';
        if (provider === 'email') return 'ای میل اکاؤنٹ';
        if (provider === 'direct') return 'براہِ راست لاگ ان';
        return 'مہمان موڈ';
    }

    getAvatarInitial(name) {
        const clean = (name || '').trim();
        return clean ? clean[0].toUpperCase() : 'م';
    }

    formatDurationSummary(totalSeconds) {
        if (!totalSeconds) return '0 سیکنڈ';
        if (totalSeconds < 60) return `${totalSeconds} سیکنڈ`;
        const mins = Math.floor(totalSeconds / 60);
        const secs = totalSeconds % 60;
        return secs > 0 ? `${mins} منٹ ${secs} سیکنڈ` : `${mins} منٹ`;
    }

    refreshUserUI() {
        const summary = UserStorage.getSummary(LESSONS.length);
        const user = summary.user;
        const isGuest = user.provider === 'guest';
        const initial = this.getAvatarInitial(user.name);
        const providerLabel = this.getProviderLabel(user.provider);
        const lastLesson = summary.lastLessonId
            ? LESSONS.find(l => l.id === summary.lastLessonId)
            : null;

        // Header button
        if (this.dom.headerUserAvatar) {
            this.dom.headerUserAvatar.textContent = initial;
        }
        if (this.dom.headerUserName) {
            this.dom.headerUserName.textContent = isGuest ? 'لاگ ان / اکاؤنٹ' : user.name;
        }

        // Home progress strip
        if (this.dom.homeUserAvatar) this.dom.homeUserAvatar.textContent = initial;
        if (this.dom.homeUserGreeting) this.dom.homeUserGreeting.textContent = `خوش آمدید، ${user.name}`;
        if (this.dom.homeUserProviderBadge) this.dom.homeUserProviderBadge.textContent = providerLabel;
        if (this.dom.homeStatCompleted) this.dom.homeStatCompleted.textContent = `${summary.completedCount} / ${summary.totalLessonsCount}`;
        if (this.dom.homeStatAccuracy) this.dom.homeStatAccuracy.textContent = `${summary.avgAccuracy}%`;
        if (this.dom.homeStatWpm) this.dom.homeStatWpm.textContent = `${summary.bestWpm} WPM`;
        if (this.dom.homeStatLastLesson) {
            this.dom.homeStatLastLesson.textContent = lastLesson ? lastLesson.title : 'کوئی نہیں';
        }
        if (this.dom.homeContinueLabel) {
            this.dom.homeContinueLabel.textContent = lastLesson ? 'آخری سبق جاری رکھیں' : 'پہلا سبق شروع کریں';
        }

        this.renderLessonCards();
        if (this.dom.dashboardView && !this.dom.dashboardView.classList.contains('hidden')) {
            this.renderDashboard();
        }
    }

    continueLastLesson() {
        const summary = UserStorage.getSummary(LESSONS.length);
        if (summary.lastLessonId) {
            const idx = LESSONS.findIndex(l => l.id === summary.lastLessonId);
            if (idx >= 0) {
                this.selectLesson(idx);
                return;
            }
        }
        this.selectLesson(0);
    }

    openDashboard() {
        this.isTypingActive = false;
        this.isTestMode = false;
        this.clearTimers();
        this.dom.homeView.classList.add('hidden');
        this.dom.playerView.classList.add('hidden');
        this.dom.scoreModal.classList.add('hidden');
        this.dom.testSetupModal.classList.add('hidden');
        if (this.dom.authModal) this.dom.authModal.classList.add('hidden');
        if (this.dom.dashboardView) {
            this.dom.dashboardView.classList.remove('hidden');
            this.renderDashboard();
        }
    }

    renderDashboard() {
        const summary = UserStorage.getSummary(LESSONS.length);
        const user = summary.user;
        const isGuest = user.provider === 'guest';
        const initial = this.getAvatarInitial(user.name);

        if (this.dom.dashUserAvatar) this.dom.dashUserAvatar.textContent = initial;
        if (this.dom.dashUserName) this.dom.dashUserName.textContent = user.name;
        if (this.dom.dashUserProvider) this.dom.dashUserProvider.textContent = this.getProviderLabel(user.provider);
        if (this.dom.dashUserEmail) {
            this.dom.dashUserEmail.textContent = user.email
                ? user.email
                : (isGuest ? 'پروگریس اس براؤزر میں محفوظ ہے — مستقل شناخت کے لیے لاگ ان کریں' : 'پروگریس اس براؤزر میں محفوظ ہے');
        }
        if (this.dom.dashLogoutBtn) {
            this.dom.dashLogoutBtn.classList.toggle('hidden', isGuest);
        }

        if (this.dom.dashKpiCompleted) this.dom.dashKpiCompleted.textContent = `${summary.completedCount} / ${summary.totalLessonsCount}`;
        if (this.dom.dashKpiPercent) this.dom.dashKpiPercent.textContent = `${summary.completionPercent}%`;
        if (this.dom.dashProgressBar) this.dom.dashProgressBar.style.width = `${summary.completionPercent}%`;
        if (this.dom.dashKpiAccuracy) this.dom.dashKpiAccuracy.textContent = `${summary.avgAccuracy}%`;
        if (this.dom.dashKpiBestWpm) this.dom.dashKpiBestWpm.textContent = `${summary.bestWpm}`;
        if (this.dom.dashKpiAvgWpm) this.dom.dashKpiAvgWpm.textContent = `اوسط: ${summary.avgWpm} WPM`;
        if (this.dom.dashKpiStars) this.dom.dashKpiStars.textContent = `کل ستارے: ${summary.totalStars} ★`;
        if (this.dom.dashKpiChars) this.dom.dashKpiChars.textContent = `${summary.totalCharsTyped}`;
        if (this.dom.dashKpiTime) this.dom.dashKpiTime.textContent = `کل وقت: ${this.formatDurationSummary(summary.totalTypingSeconds)}`;

        const lastLesson = summary.lastLessonId
            ? LESSONS.find(l => l.id === summary.lastLessonId)
            : null;
        if (lastLesson) {
            const rec = summary.completedLessons[lastLesson.id];
            this.dom.dashLastLessonTitle.textContent = lastLesson.title;
            this.dom.dashLastLessonMeta.textContent = rec
                ? `بہترین رفتار: ${rec.bestWpm} WPM • درستگی: ${rec.bestAccuracy}% • کوششیں: ${rec.attempts}`
                : lastLesson.subtitle;
            this.dom.dashContinueBtnText.textContent = 'یہ سبق جاری رکھیں';
        } else {
            this.dom.dashLastLessonTitle.textContent = 'ابھی کوئی سبق شروع نہیں ہوا';
            this.dom.dashLastLessonMeta.textContent = 'پہلا سبق شروع کر کے اپنی رفتار اور درستگی ریکارڈ کریں';
            this.dom.dashContinueBtnText.textContent = 'پہلا سبق شروع کریں';
        }

        // Completed lessons list
        if (this.dom.dashCompletedBadge) {
            this.dom.dashCompletedBadge.textContent = `${summary.completedCount} مکمل`;
        }
        if (this.dom.dashCompletedList) {
            const completedEntries = Object.values(summary.completedLessons || {})
                .sort((a, b) => a.lessonId - b.lessonId);

            if (!completedEntries.length) {
                this.dom.dashCompletedList.innerHTML = `
                    <div class="text-center py-8 text-sm text-slate-400">
                        ابھی کوئی سبق مکمل نہیں ہوا۔ سبق مکمل کرنے پر یہاں تفصیل نظر آئے گی۔
                    </div>
                `;
            } else {
                this.dom.dashCompletedList.innerHTML = '';
                completedEntries.forEach(rec => {
                    const idx = LESSONS.findIndex(l => l.id === rec.lessonId);
                    const lesson = LESSONS[idx];
                    if (!lesson) return;
                    const row = document.createElement('div');
                    row.className = 'flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-slate-50/80 hover:bg-white border border-slate-200 hover:border-blue-300 shadow-sm transition-all';
                    const stars = Array.from({ length: 5 }, (_, i) =>
                        `<span class="${i < (rec.bestStars || 0) ? 'text-amber-400' : 'text-slate-300'}">★</span>`
                    ).join('');
                    row.innerHTML = `
                        <div class="min-w-0 space-y-2">
                            <div class="font-bold text-slate-900 text-base sm:text-lg leading-[2]">${lesson.title}</div>
                            <div class="flex items-center gap-2 flex-wrap">
                                <span dir="ltr" class="px-3 py-1 rounded-xl bg-blue-100/80 text-blue-800 border border-blue-200 font-mono text-sm sm:text-base font-extrabold">${rec.bestWpm} WPM</span>
                                <span dir="ltr" class="px-3 py-1 rounded-xl bg-emerald-100/80 text-emerald-800 border border-emerald-200 font-mono text-sm sm:text-base font-extrabold">${rec.bestAccuracy}%</span>
                                <span class="px-2.5 py-1 rounded-xl bg-white text-slate-700 border border-slate-200 text-xs sm:text-sm font-bold">کوششیں: <span class="font-mono">${rec.attempts}</span></span>
                                <span class="text-base sm:text-lg tracking-wider px-1">${stars}</span>
                            </div>
                        </div>
                        <button type="button" class="px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-sm font-bold shadow-sm shrink-0 transition-all">
                            دوبارہ مشق
                        </button>
                    `;
                    row.querySelector('button').addEventListener('click', () => this.selectLesson(idx));
                    this.dom.dashCompletedList.appendChild(row);
                });
            }
        }

        // Test history list
        if (this.dom.dashTestHistory) {
            if (!summary.testHistory.length) {
                this.dom.dashTestHistory.innerHTML = `
                    <div class="text-center py-8 text-sm text-slate-400">
                        ابھی کوئی ٹائپنگ ٹیسٹ نہیں دیا گیا۔ ٹیسٹ دینے پر نتیجہ یہاں محفوظ ہوگا۔
                    </div>
                `;
            } else {
                this.dom.dashTestHistory.innerHTML = summary.testHistory.map(t => {
                    const stars = Array.from({ length: 5 }, (_, i) =>
                        `<span class="${i < (t.stars || 0) ? 'text-amber-400' : 'text-slate-300'}">★</span>`
                    ).join('');
                    return `
                        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-slate-50/80 border border-slate-200 shadow-sm">
                            <div class="min-w-0 space-y-2">
                                <div class="font-bold text-slate-900 text-base sm:text-lg leading-[2]">${t.passageTitle}</div>
                                <div class="flex items-center gap-2 flex-wrap">
                                    <span dir="ltr" class="px-3 py-1 rounded-xl bg-blue-100/80 text-blue-800 border border-blue-200 font-mono text-sm sm:text-base font-extrabold">${t.wpm} WPM</span>
                                    <span dir="ltr" class="px-3 py-1 rounded-xl bg-emerald-100/80 text-emerald-800 border border-emerald-200 font-mono text-sm sm:text-base font-extrabold">${t.accuracy}%</span>
                                    <span dir="ltr" class="px-2.5 py-1 rounded-xl bg-white text-slate-700 border border-slate-200 font-mono text-xs sm:text-sm font-bold">${t.elapsedSeconds}s</span>
                                </div>
                            </div>
                            <div class="text-base sm:text-lg tracking-wider shrink-0">${stars}</div>
                        </div>
                    `;
                }).join('');
            }
        }
    }

    openAuthModal() {
        this.isTypingActive = false;
        this.showAuthError('');
        this.renderSavedAccounts();

        const showTransfer = UserStorage.getCurrentUser().id === 'guest' && UserStorage.hasGuestProgress();
        if (this.dom.authTransferGuestWrap) {
            this.dom.authTransferGuestWrap.classList.toggle('hidden', !showTransfer);
        }
        if (this.dom.googleClientIdInput) {
            this.dom.googleClientIdInput.value = UserStorage.getGoogleClientId();
        }

        this.switchAuthTab(this.activeAuthTab || 'direct');
        if (this.dom.authModal) this.dom.authModal.classList.remove('hidden');
    }

    closeAuthModal() {
        if (this.dom.authModal) this.dom.authModal.classList.add('hidden');
        this.showAuthError('');
    }

    showAuthError(msg) {
        if (!this.dom.authErrorBox) return;
        if (!msg) {
            this.dom.authErrorBox.classList.add('hidden');
            this.dom.authErrorBox.textContent = '';
        } else {
            this.dom.authErrorBox.textContent = msg;
            this.dom.authErrorBox.classList.remove('hidden');
        }
    }

    switchAuthTab(tab) {
        this.activeAuthTab = tab;
        this.showAuthError('');

        document.querySelectorAll('.auth-tab-btn').forEach(btn => {
            const isActive = btn.getAttribute('data-auth-tab') === tab;
            btn.className = isActive
                ? 'auth-tab-btn py-2 px-2 rounded-xl text-xs sm:text-sm font-bold bg-white text-blue-700 shadow-sm transition-all'
                : 'auth-tab-btn py-2 px-2 rounded-xl text-xs sm:text-sm font-bold text-slate-600 hover:text-slate-900 transition-all';
        });

        if (this.dom.authFormDirect) this.dom.authFormDirect.classList.toggle('hidden', tab !== 'direct');
        if (this.dom.authPanelGoogle) this.dom.authPanelGoogle.classList.toggle('hidden', tab !== 'google');
        if (this.dom.authFormAccount) this.dom.authFormAccount.classList.toggle('hidden', tab !== 'account');

        if (tab === 'google') {
            this.initGoogleSignIn();
        }
    }

    renderSavedAccounts() {
        if (!this.dom.savedAccountsSection || !this.dom.savedAccountsList) return;
        const users = UserStorage.getSavedUsers();
        const activeId = UserStorage.getCurrentUser().id;
        this.dom.savedAccountsSection.classList.toggle('hidden', users.length === 0);
        this.dom.savedAccountsList.innerHTML = '';

        users.forEach(u => {
            const btn = document.createElement('button');
            btn.type = 'button';
            const isActive = u.id === activeId;
            btn.className = `px-3 py-1.5 rounded-xl text-xs font-bold border transition-all flex items-center gap-1.5 ${isActive ? 'bg-blue-600 text-white border-blue-600' : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-blue-300'}`;
            btn.innerHTML = `<span>${this.getAvatarInitial(u.name)}</span><span>${u.name}</span>`;
            btn.addEventListener('click', () => {
                UserStorage.switchUser(u.id);
                this.closeAuthModal();
                this.refreshUserUI();
            });
            this.dom.savedAccountsList.appendChild(btn);
        });
    }

    initGoogleSignIn() {
        const clientId = UserStorage.getGoogleClientId();
        const canUseGsi = Boolean(
            clientId &&
            window.location.protocol.startsWith('http') &&
            window.google &&
            window.google.accounts &&
            window.google.accounts.id
        );

        if (!this.dom.googleGsiLiveWrap || !this.dom.googleGsiBtnContainer) return;

        if (canUseGsi) {
            this.dom.googleGsiLiveWrap.classList.remove('hidden');
            this.dom.googleGsiBtnContainer.innerHTML = '';
            try {
                window.google.accounts.id.initialize({
                    client_id: clientId,
                    callback: (response) => {
                        const payload = UserStorageManager.decodeJwtPayload(response.credential);
                        if (payload) {
                            const transfer = this.dom.authTransferGuest ? this.dom.authTransferGuest.checked : true;
                            UserStorage.loginWithGoogleProfile({
                                sub: payload.sub,
                                name: payload.name,
                                email: payload.email,
                                picture: payload.picture,
                                transferGuest: transfer
                            });
                            this.closeAuthModal();
                            this.refreshUserUI();
                        } else {
                            this.showAuthError('گوگل سائن ان کی تصدیق نہیں ہو سکی۔');
                        }
                    }
                });
                window.google.accounts.id.renderButton(this.dom.googleGsiBtnContainer, {
                    theme: 'outline',
                    size: 'large',
                    width: 280
                });
            } catch (err) {
                this.dom.googleGsiLiveWrap.classList.add('hidden');
            }
        } else {
            this.dom.googleGsiLiveWrap.classList.add('hidden');
        }
    }

    logoutUser() {
        UserStorage.logout();
        this.refreshUserUI();
    }

    confirmResetProgress() {
        if (confirm('کیا آپ واقعی موجودہ اکاؤنٹ کا تمام ریکارڈ اور پروگریس صاف کرنا چاہتے ہیں؟')) {
            UserStorage.resetCurrentUserProgress();
            this.refreshUserUI();
        }
    }

    returnHome() {
        this.isTypingActive = false;
        this.isTestMode = false;
        this.clearTimers();
        this.dom.playerView.classList.add('hidden');
        if (this.dom.dashboardView) this.dom.dashboardView.classList.add('hidden');
        this.dom.scoreModal.classList.add('hidden');
        this.dom.testSetupModal.classList.add('hidden');
        if (this.dom.authModal) this.dom.authModal.classList.add('hidden');
        this.dom.homeView.classList.remove('hidden');
        this.refreshUserUI();
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.app = new UrduTypingApp();
});
