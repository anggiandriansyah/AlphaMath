/**
 * ALPHAMATH MASTER APPLICATION CONTROLLER (MVP EDITION)
 * Implements the 5-menu PDF structure: Home, Belajar, AI Tutor, Game, Profil
 * Includes Onboarding, Detail Materi, Formula Book, Bookmarks, Study Planner,
 * Achievements, Accessibility (font size + light/dark mode), and 160-level Practice/Exam engine.
 */

class AlphaApp {
  constructor() {
    this.curriculum = window.ALPHAMATH_CURRICULUM || [];
    this.storage = window.alphaStorage;
    this.audio = window.alphaAudio;
    this.cert = window.alphaCertificate;
    this.tutor = window.alphaTutor;
    this.games = window.alphaGames;
    this.cloud = window.alphaCloud;

    this.currentTab = 'home';
    this.currentLbPeriod = 'daily';
    this.selectedDuelMode = 'adu-cepat';
    this.selectedDuelDiff = 'easy';
    this.selectedTier = 'ALL';
    this.selectedFormulaTier = 'ALL';
    this.searchQuery = '';

    this.activeSession = null;
    this.timerInterval = null;
    this.timerSecondsRemaining = 0;
    this.dailyCountdownInterval = null;
    this.THEME_KEY = 'ALPHAMATH_THEME';
  }

  async init() {
    this.applySavedTheme();
    this.applyFontSize();
    this.bindEvents();
    this.renderHeader();
    this.renderDailyTracker();
    this.renderHomeView();
    this.startDailyResetCountdown();

    // Auto-hide splash after ~1.8s
    this.splashTimer = setTimeout(() => this.hideSplash(), 1850);

    // Restore Supabase cloud session if online
    if (this.cloud) {
      const user = await this.cloud.restoreSession();
      if (user) {
        await this.cloud.pullFullState(this.storage);
        this.renderHeader();
        this.renderDailyTracker();
        this.renderHomeView();
        this.updateCloudAccountUI();
      } else if (!this.storage.data.onboardingCompleted) {
        setTimeout(() => this.openOnboardingModal('signup'), 1900);
      }
    } else if (!this.storage.data.onboardingCompleted) {
      setTimeout(() => this.openOnboardingModal('signup'), 1900);
    }

    // Support direct ?room=123456 invite link
    try {
      const roomParam = new URLSearchParams(window.location.search).get('room');
      const cleanRoom = (roomParam || '').replace(/\D/g, '').slice(0, 6);
      if (cleanRoom.length === 6) {
        this.switchTab('game');
        const input = document.getElementById('duelCodeInput');
        if (input) input.value = cleanRoom;
        this.showToast(`Kode room ${cleanRoom} siap. Klik Gabung untuk mulai!`);
      }
    } catch (_) {}
  }

  hideSplash() {
    if (this.splashTimer) {
      clearTimeout(this.splashTimer);
      this.splashTimer = null;
    }
    const el = document.getElementById('splashScreen');
    if (!el) return;
    el.classList.add('fade-out');
    setTimeout(() => { el.style.display = 'none'; }, 400);
  }

  applySavedTheme() {
    const saved = localStorage.getItem(this.THEME_KEY) || 'light';
    this.setTheme(saved, false);
  }

  setTheme(theme, playClick = true) {
    const normalized = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', normalized);
    localStorage.setItem(this.THEME_KEY, normalized);

    const sun = document.getElementById('themeIconSun');
    const moon = document.getElementById('themeIconMoon');
    const label = document.getElementById('themeToggleLabel');
    const btn = document.getElementById('btnThemeToggle');

    if (sun && moon) {
      sun.style.display = normalized === 'dark' ? 'block' : 'none';
      moon.style.display = normalized === 'dark' ? 'none' : 'block';
    }
    if (label) label.textContent = normalized === 'dark' ? 'Terang' : 'Gelap';
    if (btn) btn.setAttribute('aria-label', normalized === 'dark' ? 'Ganti ke mode terang' : 'Ganti ke mode gelap');
    if (playClick && this.audio) this.audio.playClick();
  }

  applyFontSize() {
    const size = this.storage.data.preferences.fontSize || 'normal';
    document.documentElement.setAttribute('data-font-size', size);
    const nBtn = document.getElementById('btnFontNormal');
    const lBtn = document.getElementById('btnFontLarge');
    if (nBtn) nBtn.classList.toggle('active', size === 'normal');
    if (lBtn) lBtn.classList.toggle('active', size === 'large');
  }

  setFontSize(size) {
    this.storage.setFontSize(size);
    this.applyFontSize();
    this.audio.playClick();
  }

  bindEvents() {
    // 5 Main Navigation Tabs
    document.querySelectorAll('.nav-tab-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        this.switchTab(e.currentTarget.dataset.tab);
        this.audio.playClick();
      });
    });

    // Belajar sub-tabs
    document.querySelectorAll('[data-learn-tab]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        this.openLearnSubtab(e.currentTarget.dataset.learnTab);
        this.audio.playClick();
      });
    });

    // Game sub-tabs
    document.querySelectorAll('[data-game-tab]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        this.openGameSubtab(e.currentTarget.dataset.gameTab);
        this.audio.playClick();
      });
    });

    // Profile sub-tabs
    document.querySelectorAll('[data-profile-tab]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        this.openProfileSubtab(e.currentTarget.dataset.profileTab);
        this.audio.playClick();
      });
    });

    // Tier Filter Pills (Levels)
    document.querySelectorAll('#learn-panel-levels .tier-pill').forEach(pill => {
      pill.addEventListener('click', (e) => {
        document.querySelectorAll('#learn-panel-levels .tier-pill').forEach(p => p.classList.remove('active'));
        e.currentTarget.classList.add('active');
        this.selectedTier = e.currentTarget.dataset.tier;
        this.renderLevelsGrid();
        this.audio.playClick();
      });
    });

    // Formula Tier Pills
    document.querySelectorAll('#formulaTierPills .tier-pill').forEach(pill => {
      pill.addEventListener('click', (e) => {
        document.querySelectorAll('#formulaTierPills .tier-pill').forEach(p => p.classList.remove('active'));
        e.currentTarget.classList.add('active');
        this.selectedFormulaTier = e.currentTarget.dataset.ftier;
        this.renderFormulaBook();
        this.audio.playClick();
      });
    });

    // Search Input
    const searchInput = document.getElementById('levelSearchInput');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        this.searchQuery = e.target.value.toLowerCase().trim();
        this.renderLevelsGrid();
      });
    }

    // Audio toggle
    const musicBtn = document.getElementById('btnMusicToggle');
    if (musicBtn) {
      musicBtn.addEventListener('click', () => {
        const isPlaying = this.audio.toggleMusic();
        musicBtn.classList.toggle('active', isPlaying);
        musicBtn.setAttribute('aria-pressed', String(isPlaying));
        const label = musicBtn.querySelector('.audio-label');
        if (label) label.textContent = isPlaying ? 'Musik: Nyala' : 'Musik: Mati';
      });
    }

    // Theme toggle
    const themeBtn = document.getElementById('btnThemeToggle');
    if (themeBtn) {
      themeBtn.addEventListener('click', () => {
        const current = document.documentElement.getAttribute('data-theme') || 'light';
        this.setTheme(current === 'dark' ? 'light' : 'dark', true);
      });
    }

    // User Chip
    const userChip = document.getElementById('headerUserChip');
    if (userChip) {
      userChip.addEventListener('click', () => {
        this.switchTab('profile');
        this.audio.playClick();
      });
    }

    // Leaderboard period tabs
    document.addEventListener('click', (e) => {
      if (e.target.matches('.lb-tab-btn')) {
        document.querySelectorAll('.lb-tab-btn').forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        this.renderLeaderboardTable(e.target.dataset.period);
        this.audio.playClick();
      }
    });

    // Escape closes modals
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (this.activeSession) this.closeSessionModal();
        this.closeDetailModal();
        this.closeOnboardingModal();
        this.closeDuelCodeModal();
      }
    });

    // Click backdrop closes onboarding modal
    const obModal = document.getElementById('onboardingModal');
    if (obModal) {
      obModal.addEventListener('click', (e) => {
        if (e.target === obModal) this.closeOnboardingModal();
      });
    }

    // PWA Service Worker & install prompt
    this.setupPwa();
  }

  setupPwa() {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch((err) => {
        console.warn('Service worker registration skipped:', err);
      });
    }

    const updateStatus = () => {
      const el = document.getElementById('pwaStatusText');
      if (el) {
        el.textContent = navigator.onLine
          ? 'Status koneksi: Online (akun & leaderboard aktif).'
          : 'Status koneksi: Offline (fitur belajar, latihan, game solo & vs COM tetap aktif).';
      }
    };
    window.addEventListener('online', () => {
      updateStatus();
      this.showToast('Koneksi kembali online.', 'success');
      if (this.cloud && this.cloud.user) this.cloud.pushFullState(this.storage.data);
    });
    window.addEventListener('offline', () => {
      updateStatus();
      this.showToast('Mode offline aktif. Fitur lokal tetap berjalan.', 'error');
    });
    updateStatus();

    this.deferredInstallPrompt = null;
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      this.deferredInstallPrompt = e;
      const btn = document.getElementById('btnInstallPwa');
      if (btn) btn.style.display = 'inline-flex';
    });
  }

  async installPwa() {
    if (!this.deferredInstallPrompt) return;
    this.deferredInstallPrompt.prompt();
    await this.deferredInstallPrompt.userChoice;
    this.deferredInstallPrompt = null;
    const btn = document.getElementById('btnInstallPwa');
    if (btn) btn.style.display = 'none';
  }

  switchTab(tabName) {
    this.games.stop();
    this.currentTab = tabName;
    document.querySelectorAll('.nav-tab-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tab === tabName);
    });
    document.querySelectorAll('.view-section').forEach(sec => {
      sec.style.display = 'none';
    });
    const target = document.getElementById(`view-${tabName}`);
    if (target) target.style.display = 'block';

    if (tabName === 'home') this.renderHomeView();
    else if (tabName === 'levels') this.renderLevelsGrid();
    else if (tabName === 'tutor') {
      const sel = document.getElementById('tutorTierSelect');
      if (sel) sel.value = this.storage.data.preferences.tier || 'SD';
      this.updateTutorQuotaUI();
    } else if (tabName === 'game') this.renderGameCenter();
    else if (tabName === 'profile') {
      this.renderProfileView();
      this.renderAchievements();
      this.renderScoreHistoryView();
      this.applyFontSize();
    }
  }

  openLearnSubtab(sub) {
    if (this.currentTab !== 'levels') this.switchTab('levels');
    document.querySelectorAll('[data-learn-tab]').forEach(b => b.classList.toggle('active', b.dataset.learnTab === sub));
    ['levels', 'formulas', 'bookmarks'].forEach(k => {
      const el = document.getElementById(`learn-panel-${k}`);
      if (el) el.style.display = k === sub ? 'block' : 'none';
    });
    if (sub === 'levels') this.renderLevelsGrid();
    else if (sub === 'formulas') this.renderFormulaBook();
    else if (sub === 'bookmarks') this.renderBookmarks();
  }

  openGameSubtab(sub) {
    if (this.currentTab !== 'game') this.switchTab('game');
    document.querySelectorAll('[data-game-tab]').forEach(b => b.classList.toggle('active', b.dataset.gameTab === sub));
    document.getElementById('game-panel-play').style.display = sub === 'play' ? 'block' : 'none';
    const shopEl = document.getElementById('game-panel-shop');
    if (shopEl) shopEl.style.display = sub === 'shop' ? 'block' : 'none';
    document.getElementById('game-panel-leaderboard').style.display = sub === 'leaderboard' ? 'block' : 'none';
    if (sub === 'leaderboard') {
      if (!navigator.onLine) {
        this.showToast('Leaderboard memerlukan koneksi internet.', 'error');
      }
      this.renderLeaderboardTable('daily');
    } else if (sub === 'shop') {
      this.renderShop();
    } else this.renderGameCenter();
  }

  openProfileSubtab(sub) {
    if (this.currentTab !== 'profile') this.switchTab('profile');
    document.querySelectorAll('[data-profile-tab]').forEach(b => b.classList.toggle('active', b.dataset.profileTab === sub));
    ['account', 'achievements', 'history', 'settings'].forEach(k => {
      const el = document.getElementById(`profile-panel-${k}`);
      if (el) el.style.display = k === sub ? 'block' : 'none';
    });
    if (sub === 'account') this.renderProfileView();
    else if (sub === 'achievements') this.renderAchievements();
    else if (sub === 'history') this.renderScoreHistoryView();
    else if (sub === 'settings') this.applyFontSize();
  }

  // --- ONBOARDING & AUTH (Username + Password via Supabase) ---
  openOnboardingModal(tab = 'signup') {
    const modal = document.getElementById('onboardingModal');
    if (!modal) return;
    this.clearAuthFeedback();
    this.switchAuthTab(tab);
    document.getElementById('onboardName').value = this.storage.data.profile.name || '';
    document.getElementById('onboardTier').value = this.storage.data.preferences.tier || 'SD';
    document.getElementById('onboardTarget').value = String(this.storage.data.dailyTarget.targetExp || 200);
    modal.style.display = 'flex';
  }

  switchAuthTab(tab) {
    const isSignup = tab !== 'login';
    document.getElementById('authTabSignup').classList.toggle('active', isSignup);
    document.getElementById('authTabLogin').classList.toggle('active', !isSignup);
    document.getElementById('signupForm').style.display = isSignup ? 'flex' : 'none';
    document.getElementById('loginForm').style.display = isSignup ? 'none' : 'flex';
    this.clearAuthFeedback();
  }

  showAuthFeedback(message, type = 'error') {
    const el = document.getElementById('authFeedback');
    if (!el) return;
    el.textContent = message;
    el.className = `auth-feedback ${type}`;
  }

  clearAuthFeedback() {
    const el = document.getElementById('authFeedback');
    if (!el) return;
    el.textContent = '';
    el.className = 'auth-feedback';
  }

  async handleSignUp(e) {
    e.preventDefault();
    const btn = document.getElementById('btnSignupSubmit');
    const username = document.getElementById('signupUsername').value.trim();
    const password = document.getElementById('signupPassword').value;
    const displayName = document.getElementById('onboardName').value.trim() || username;
    const tier = document.getElementById('onboardTier').value;
    const target = document.getElementById('onboardTarget').value;

    btn.disabled = true;
    btn.textContent = 'Membuat akun...';
    this.clearAuthFeedback();

    const res = this.cloud
      ? await this.cloud.signUp(username, password, displayName, tier, target)
      : { ok: false, error: 'Koneksi Supabase belum tersedia. Anda bisa menutup modal untuk bermain offline.' };

    btn.disabled = false;
    btn.textContent = 'Daftar & mulai belajar';

    if (!res.ok) {
      this.showAuthFeedback(res.error, 'error');
      return;
    }

    if (res.needsConfirm) {
      this.showAuthFeedback(res.message, 'success');
      return;
    }

    this.audio.playCorrect();
    document.getElementById('onboardingModal').style.display = 'none';
    this.renderHeader();
    this.renderDailyTracker();
    this.renderHomeView();
    this.updateCloudAccountUI();
  }

  async handleLogin(e) {
    e.preventDefault();
    const btn = document.getElementById('btnLoginSubmit');
    const username = document.getElementById('loginUsername').value.trim();
    const password = document.getElementById('loginPassword').value;

    btn.disabled = true;
    btn.textContent = 'Memeriksa akun...';
    this.clearAuthFeedback();

    const res = this.cloud
      ? await this.cloud.signIn(username, password)
      : { ok: false, error: 'Tidak dapat terhubung ke server Supabase.' };

    btn.disabled = false;
    btn.textContent = 'Masuk ke akun';

    if (!res.ok) {
      this.showAuthFeedback(res.error, 'error');
      return;
    }

    this.audio.playCorrect();
    document.getElementById('onboardingModal').style.display = 'none';
    this.renderHeader();
    this.renderDailyTracker();
    this.renderHomeView();
    this.updateCloudAccountUI();
  }

  async handleLogout() {
    if (!confirm('Keluar dari akun online ini? Progres tetap aman tersimpan di server.')) return;
    if (this.cloud) await this.cloud.signOut();
    this.updateCloudAccountUI();
    this.openOnboardingModal('login');
  }

  updateCloudAccountUI() {
    const authBtn = document.getElementById('btnProfileAuth');
    const logoutBtn = document.getElementById('btnProfileLogout');
    const isLoggedIn = Boolean(this.cloud && this.cloud.user);

    if (authBtn) authBtn.style.display = isLoggedIn ? 'none' : 'inline-flex';
    if (logoutBtn) logoutBtn.style.display = isLoggedIn ? 'inline-flex' : 'none';
  }

  closeOnboardingModal() {
    const modal = document.getElementById('onboardingModal');
    if (!modal || modal.style.display === 'none') return;
    this.storage.data.onboardingCompleted = true;
    this.storage.saveData();
    modal.style.display = 'none';
    this.audio.playClick();
  }

  // --- HEADER & TRACKER ---
  renderHeader() {
    const prof = this.storage.data.profile;
    const frameTier = this.storage.getAvatarFrameTier(prof.level);
    document.getElementById('chipUserName').textContent = prof.name;
    document.getElementById('chipUserLevel').textContent = `Lv.${prof.level}`;
    document.getElementById('chipUserAvatar').textContent = this.getAvatarSymbol(prof.avatarIcon);
    document.getElementById('chipAvatarFrame').className = `avatar-frame-container ${frameTier.className}`;
  }

  renderDailyTracker() {
    const dt = this.storage.data.dailyTarget;
    const prof = this.storage.data.profile;
    const greetEl = document.getElementById('homeGreeting');
    if (greetEl) greetEl.textContent = `Halo, ${prof.name}.`;

    document.getElementById('trackerStreakDays').textContent = dt.streakDays;
    document.getElementById('trackerTodayExp').textContent = `${dt.todayExp} EXP`;
    document.getElementById('trackerTargetExp').textContent = `/ ${dt.targetExp} EXP`;

    const pct = Math.min(1, Math.max(0, dt.todayExp / dt.targetExp));
    document.getElementById('trackerProgressFill').style.transform = `scaleX(${pct})`;

    const statusEl = document.getElementById('trackerStatusText');
    if (dt.todayExp >= dt.targetExp) {
      statusEl.innerHTML = `<strong style="color: var(--ink-mint);">Target hari ini selesai.</strong>`;
    } else {
      statusEl.textContent = `Kurang ${dt.targetExp - dt.todayExp} EXP untuk menyelesaikan target hari ini.`;
    }
  }

  // --- HOME DASHBOARD (PDF §5) ---
  renderHomeView() {
    const data = this.storage.data;
    const examsPassed = Object.values(data.levelProgress).filter(p => p.examCompleted && p.examScore >= 70).length;
    const achievements = this.storage.getAchievements();
    const badgesUnlocked = achievements.filter(a => a.unlocked).length;

    document.getElementById('homeStatsRow').innerHTML = `
      <div class="mini-stat-card"><span class="mini-stat-val">Lv.${data.profile.level}</span><span class="mini-stat-lbl">Level pengguna</span></div>
      <div class="mini-stat-card"><span class="mini-stat-val">${data.profile.totalExp}</span><span class="mini-stat-lbl">Total EXP</span></div>
      <div class="mini-stat-card"><span class="mini-stat-val">${examsPassed}/${this.curriculum.length}</span><span class="mini-stat-lbl">Level lulus</span></div>
      <div class="mini-stat-card"><span class="mini-stat-val">${badgesUnlocked}/${achievements.length}</span><span class="mini-stat-lbl">Achievement</span></div>
    `;

    const lastId = data.lastVisitedLevelId || 1;
    const level = this.curriculum.find(l => l.id === lastId) || this.curriculum[0];
    document.getElementById('homeContinueCard').innerHTML = `
      <div>
        <span class="level-badge badge-${level.tier.toLowerCase()}" style="background: rgba(255,255,255,0.65); color: #1E4D36;">Lanjutkan belajar</span>
        <h2 style="margin-top: 0.65rem;">Level ${level.id}: ${level.title}</h2>
        <p style="margin-top: 0.25rem;">${level.grade} · Buka materi, rumus, latihan tanpa timer, atau ujian.</p>
      </div>
      <div style="display: flex; flex-wrap: wrap; gap: 0.55rem;">
        <button type="button" class="btn-primary" onclick="window.alphaApp.openDetailModal(${level.id})">Lihat materi</button>
        <button type="button" class="btn-secondary" style="background: #FFFFFF; color: #1E4D36; border-color: transparent;" onclick="window.alphaApp.startSession(${level.id}, 'practice')">Mulai latihan</button>
      </div>
    `;

    document.getElementById('homeBookmarkCount').textContent = `${data.bookmarks.length} materi tersimpan`;
    document.getElementById('homeBadgeCount').textContent = `${badgesUnlocked}/${achievements.length} badge terbuka`;
    document.getElementById('homeDailyQuizStatus').textContent = data.dailyQuiz.completed
      ? `Selesai (skor ${data.dailyQuiz.score}/100)`
      : 'Reset pukul 00:00';

    this.renderPlanner();
    this.renderHomeDailyQuizCard();
  }

  renderPlanner() {
    const tasks = this.storage.data.plannerTasks;
    const done = tasks.filter(t => t.done).length;
    document.getElementById('plannerCounter').textContent = `${done}/${tasks.length} selesai`;
    document.getElementById('plannerList').innerHTML = tasks.length === 0
      ? `<li style="font-size: 0.85rem; color: var(--text-muted);">Belum ada target belajar.</li>`
      : tasks.map(t => `
          <li class="planner-item ${t.done ? 'done' : ''}">
            <label>
              <input type="checkbox" ${t.done ? 'checked' : ''} onchange="window.alphaApp.togglePlanner('${t.id}')">
              <span>${this.escapeHtml(t.text)}</span>
            </label>
            <button type="button" class="btn-tiny-del" onclick="window.alphaApp.deletePlanner('${t.id}')" aria-label="Hapus target">Hapus</button>
          </li>
        `).join('');
  }

  handleAddPlannerTask(e) {
    e.preventDefault();
    const input = document.getElementById('plannerNewInput');
    if (input.value.trim()) {
      this.storage.addPlannerTask(input.value);
      input.value = '';
      this.renderPlanner();
      this.audio.playClick();
    }
  }

  togglePlanner(id) {
    this.storage.togglePlannerTask(id);
    this.renderPlanner();
    this.audio.playClick();
  }

  deletePlanner(id) {
    this.storage.deletePlannerTask(id);
    this.renderPlanner();
  }

  openDailyQuizFromHome() {
    const dq = this.storage.data.dailyQuiz;
    if (dq.completed) {
      document.getElementById('homeDailyQuizPanel').scrollIntoView({ behavior: 'smooth' });
    } else {
      if (!this.requireOnlineAuth('Kuis Harian')) return;
      this.startDailyQuizSession();
    }
  }

  renderHomeDailyQuizCard() {
    const el = document.getElementById('homeDailyQuizPanel');
    if (!el) return;
    const dq = this.storage.data.dailyQuiz;
    const today = new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' });

    el.innerHTML = `
      <div class="content-panel" style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 1rem;">
        <div>
          <h3 style="font-size: 1.12rem;">Kuis Harian · ${today}</h3>
          <p style="font-size: 0.88rem; color: var(--text-muted);">
            ${dq.completed ? `Skor hari ini: ${dq.score}/100 (+${dq.expEarned} EXP). Kuis baru dibuka pukul 00:00.` : '5 soal campuran berhadiah hingga 150 EXP untuk menjaga streak harian.'}
          </p>
        </div>
        <div style="display: flex; align-items: center; gap: 0.75rem; flex-wrap: wrap;">
          <span class="countdown-chip">Reset <span id="dailyResetCountdownVal">--:--:--</span></span>
          ${dq.completed ? '' : `<button type="button" class="btn-primary" onclick="window.alphaApp.startDailyQuizSession()">Mulai kuis</button>`}
        </div>
      </div>
    `;
  }

  // --- AREA PEMBELAJARAN: 160 LEVELS, FORMULA BOOK, BOOKMARKS ---
  renderLevelsGrid() {
    const container = document.getElementById('levelsGridContainer');
    if (!container) return;
    let filtered = this.curriculum;
    if (this.selectedTier !== 'ALL') filtered = filtered.filter(l => l.tier === this.selectedTier);
    if (this.searchQuery) {
      filtered = filtered.filter(l =>
        l.title.toLowerCase().includes(this.searchQuery) ||
        l.grade.toLowerCase().includes(this.searchQuery) ||
        `level ${l.id}`.includes(this.searchQuery)
      );
    }

    if (filtered.length === 0) {
      container.innerHTML = `<div style="grid-column: 1/-1; text-align: center; padding: 2.5rem 1rem; color: var(--text-muted);">Tidak ada level yang cocok dengan pencarian "${this.escapeHtml(this.searchQuery)}".</div>`;
      return;
    }

    container.innerHTML = filtered.map(l => this.renderLevelCardHtml(l)).join('');
  }

  renderLevelCardHtml(level) {
    const state = this.storage.getLevelState(level.id);
    const isLocked = !state.unlocked;
    const isPracticePassed = state.practiceScore >= level.requiredPracticeScore;
    const isExamTaken = state.examCompleted;
    const badgeClass = `badge-${level.tier.toLowerCase()}`;

    return `
      <div class="level-card ${isLocked ? 'locked' : ''}" data-level-id="${level.id}">
        <div class="level-card-header">
          <span class="level-badge ${badgeClass}">${level.tier} • Lv.${level.id}</span>
          <span class="level-status-tag ${isExamTaken ? 'done' : (!isLocked ? 'open' : '')}">
            ${isLocked ? 'Terkunci' : (isExamTaken ? 'Selesai' : 'Terbuka')}
          </span>
        </div>
        <h3 class="level-title">${level.title}</h3>
        <p class="level-grade">${level.grade}</p>
        <div class="level-scores-bar">
          <div class="score-chip">
            <span class="score-chip-label">Latihan</span>
            <span class="score-chip-val ${isPracticePassed ? 'passed' : ''}">${state.practiceScore > 0 ? `${state.practiceScore}/100` : '-'}</span>
          </div>
          <div class="score-chip">
            <span class="score-chip-label">Ujian (1x)</span>
            <span class="score-chip-val ${state.examScore !== null && state.examScore >= 70 ? 'passed' : ''}">${state.examScore !== null ? `${state.examScore}/100` : '-'}</span>
          </div>
        </div>
        <div class="level-card-actions">
          <button type="button" class="btn-level-act btn-level-practice" onclick="window.alphaApp.openDetailModal(${level.id})" ${isLocked ? 'disabled' : ''}>Materi</button>
          <button type="button" class="btn-level-act btn-level-practice" onclick="window.alphaApp.startSession(${level.id}, 'practice')" ${isLocked ? 'disabled' : ''}>Latihan</button>
          <button type="button" class="btn-level-act btn-level-exam" onclick="window.alphaApp.startSession(${level.id}, 'exam')" ${isLocked || !isPracticePassed || isExamTaken ? 'disabled' : ''}>${isExamTaken ? 'Tuntas' : 'Ujian'}</button>
        </div>
      </div>
    `;
  }

  renderFormulaBook() {
    const grid = document.getElementById('formulaBookGrid');
    if (!grid) return;
    const items = this.selectedFormulaTier === 'ALL'
      ? window.ALPHAMATH_FORMULA_BOOK
      : window.ALPHAMATH_FORMULA_BOOK.filter(f => f.tier === this.selectedFormulaTier);
    grid.innerHTML = items.map(f => `
      <div class="formula-card">
        <div><span class="level-badge badge-${f.tier.toLowerCase()}">${f.tier}</span></div>
        <h3 style="font-size: 1.02rem;">${f.topic}</h3>
        <div class="formula-code-box">${f.formula}</div>
        <p class="formula-example">${f.example}</p>
      </div>
    `).join('');
  }

  renderBookmarks() {
    const grid = document.getElementById('bookmarksGrid');
    if (!grid) return;
    const ids = this.storage.data.bookmarks;
    if (ids.length === 0) {
      grid.innerHTML = `<div style="grid-column: 1/-1; text-align: center; padding: 2.5rem 1rem; color: var(--text-muted);">Belum ada materi yang disimpan. Buka tombol <strong>Materi</strong> di level mana saja lalu klik <strong>Simpan Bookmark</strong>.</div>`;
      return;
    }
    const items = ids.map(id => this.curriculum.find(l => l.id === id)).filter(Boolean);
    grid.innerHTML = items.map(l => this.renderLevelCardHtml(l)).join('');
  }

  // --- DETAIL MATERI MODAL (PDF §6 #07) ---
  openDetailModal(levelId) {
    const level = this.curriculum.find(l => l.id === parseInt(levelId, 10));
    if (!level) return;
    this.storage.setLastVisitedLevel(level.id);
    const state = this.storage.getLevelState(level.id);
    const bookmarked = this.storage.isBookmarked(level.id);
    const note = this.storage.getNote(level.id);

    document.getElementById('detailBadge').textContent = `${level.tier} • Level ${level.id}`;
    document.getElementById('detailBadge').className = `level-badge badge-${level.tier.toLowerCase()}`;
    document.getElementById('detailTitle').textContent = level.title;

    const sampleQ = level.practiceQuestions && level.practiceQuestions[0];
    document.getElementById('detailModalBody').innerHTML = `
      <p style="margin-bottom: 1rem; color: var(--text-secondary);">${level.summary}</p>
      <div class="formula-drawer">
        <h4>Rumus utama</h4>
        <ul class="formula-list">${level.formula.map(f => `<li>${f}</li>`).join('')}</ul>
      </div>
      ${sampleQ ? `
        <div class="content-panel" style="padding: 1rem; margin-bottom: 1rem; box-shadow: none;">
          <h4 style="font-size: 0.9rem; margin-bottom: 0.3rem;">Contoh soal & pembahasan</h4>
          <p style="font-weight: 700; font-size: 0.92rem; margin-bottom: 0.25rem;">${sampleQ.question}</p>
          <p style="font-size: 0.86rem; color: var(--text-muted);">${sampleQ.explanation}</p>
        </div>
      ` : ''}
      <div>
        <label for="detailNoteInput" class="essay-label">Catatan belajar pribadi</label>
        <textarea id="detailNoteInput" class="essay-input" rows="3" placeholder="Tulis ringkasan atau trik ingat rumus...">${this.escapeHtml(note)}</textarea>
        <button type="button" class="btn-secondary" style="margin-top: 0.45rem; min-height: 38px; padding: 0.35rem 0.85rem; font-size: 0.84rem;" onclick="window.alphaApp.saveLevelNote(${level.id})">Simpan catatan</button>
      </div>
    `;

    document.getElementById('detailModalFooter').innerHTML = `
      <div style="display: flex; gap: 0.5rem; flex-wrap: wrap;">
        <button type="button" class="btn-secondary" onclick="window.alphaApp.toggleBookmarkUI(${level.id})">${bookmarked ? 'Hapus bookmark' : 'Simpan bookmark'}</button>
        <button type="button" class="btn-secondary" onclick="window.alphaApp.markStudiedUI(${level.id})">${state.studied ? 'Sudah dibaca' : 'Tandai selesai (+10 EXP)'}</button>
      </div>
      <button type="button" class="btn-primary" onclick="window.alphaApp.closeDetailModal(); window.alphaApp.startSession(${level.id}, 'practice')">Mulai latihan</button>
    `;

    document.getElementById('detailModal').style.display = 'flex';
  }

  closeDetailModal() {
    const m = document.getElementById('detailModal');
    if (m) m.style.display = 'none';
  }

  toggleBookmarkUI(levelId) {
    this.storage.toggleBookmark(levelId);
    this.openDetailModal(levelId);
    this.audio.playClick();
  }

  markStudiedUI(levelId) {
    this.storage.markLevelStudied(levelId);
    this.renderHeader();
    this.renderDailyTracker();
    this.openDetailModal(levelId);
    this.audio.playCorrect();
  }

  saveLevelNote(levelId) {
    const el = document.getElementById('detailNoteInput');
    if (el) {
      this.storage.saveNote(levelId, el.value);
      this.audio.playClick();
      this.showToast('Catatan tersimpan di perangkat.');
    }
  }

  // --- ALPHA AI TUTOR (PDF §7 & §14) ---
  handleTutorPhoto(e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    const img = document.getElementById('tutorPhotoPreview');
    const note = document.getElementById('tutorPhotoNote');
    if (img) {
      img.src = url;
      img.style.display = 'block';
    }
    if (note) note.style.display = 'block';
  }

  askTutorPreset(text) {
    document.getElementById('tutorInput').value = text;
    this.sendTutorQuestion(text);
  }

  handleTutorSubmit(e) {
    e.preventDefault();
    const input = document.getElementById('tutorInput');
    const q = input.value.trim();
    if (!q) return;
    input.value = '';
    this.sendTutorQuestion(q);
  }

  getTutorQuota() {
    const LIMIT = 20;
    const today = new Date().toISOString().split('T')[0];
    let q = { dateKey: today, used: 0 };
    try {
      const raw = JSON.parse(localStorage.getItem('ALPHAMATH_AI_QUOTA') || 'null');
      if (raw && raw.dateKey === today) q = raw;
    } catch (_) {}
    return { ...q, limit: LIMIT, remaining: Math.max(0, LIMIT - q.used) };
  }

  consumeTutorQuota() {
    const q = this.getTutorQuota();
    const updated = { dateKey: q.dateKey, used: Math.min(q.limit, q.used + 1) };
    localStorage.setItem('ALPHAMATH_AI_QUOTA', JSON.stringify(updated));
    this.updateTutorQuotaUI();
  }

  updateTutorQuotaUI() {
    const el = document.getElementById('tutorQuotaBadge');
    if (!el) return;
    const q = this.getTutorQuota();
    el.textContent = `AI hari ini: ${q.remaining}/${q.limit}`;
  }

  async sendTutorQuestion(text) {
    const box = document.getElementById('tutorMessages');
    const tier = document.getElementById('tutorTierSelect').value;

    box.innerHTML += `<div class="tutor-msg user">${this.escapeHtml(text)}</div>`;
    const loadingId = `tutor-loading-${Date.now()}`;
    box.innerHTML += `<div class="tutor-msg bot" id="${loadingId}"><em>Alpha Owl sedang berpikir...</em></div>`;
    box.scrollTop = box.scrollHeight;
    this.audio.playClick();

    // 1. LOCAL-FIRST (0 tokens!): handles arithmetic, %, !, linear, Pythagoras, derivatives, formulas & funny non-math excuses
    const localRes = this.tutor.solve(text, tier);
    const el = document.getElementById(loadingId);

    if (!localRes.honestNote) {
      if (el) {
        el.innerHTML = `
          <strong>${localRes.title}</strong>
          <ul>${localRes.steps.map(s => `<li>${this.escapeHtml(s)}</li>`).join('')}</ul>
          ${localRes.answer ? `<p style="margin-top: 0.45rem; font-weight: 800;">${this.escapeHtml(localRes.answer)}</p>` : ''}
        `;
      }
      box.scrollTop = box.scrollHeight;
      return;
    }

    // 2. Call Gemini Flash (/api/tutor) ONLY for complex/word-problem math that local solver can't handle
    const quota = this.getTutorQuota();
    if (navigator.onLine && quota.remaining > 0) {
      try {
        const resp = await fetch('/api/tutor', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ question: text, tier })
        });
        if (resp.ok) {
          const data = await resp.json();
          if (data.reply) {
            this.consumeTutorQuota();
            if (el) {
              el.innerHTML = `<strong>Alpha Owl AI (${tier})</strong><p style="margin-top:0.35rem;white-space:pre-line;">${this.escapeHtml(data.reply)}</p>`;
            }
            box.scrollTop = box.scrollHeight;
            return;
          }
        }
      } catch (_) {}
    }

    // 3. Fallback if offline / quota exhausted / GEMINI_API_KEY not configured
    if (el) {
      const limitNote = quota.remaining === 0
        ? `<div class="tutor-honest-note">Kuota AI cloud hari ini (20/20) sudah terpakai. Reset pukul 00:00 — mode lokal tetap aktif gratis!</div>`
        : '';
      el.innerHTML = `
        <strong>${localRes.title}</strong>
        <ul>${localRes.steps.map(s => `<li>${this.escapeHtml(s)}</li>`).join('')}</ul>
        ${limitNote || (localRes.honestNote ? `<div class="tutor-honest-note">${localRes.honestNote}</div>` : '')}
      `;
    }
    box.scrollTop = box.scrollHeight;
  }

  // --- GAME CENTER (PDF §9) ---
  renderGameCenter() {
    this.renderDuelCharPicker();
    const stats = this.storage.data.gameStats;
    document.getElementById('gameCardsGrid').innerHTML = `
      <div class="game-card">
        <div>
          <span class="level-badge badge-sd">Hitung cepat</span>
          <h3 style="margin-top: 0.45rem;">Speed Calculation</h3>
          <p style="font-size: 0.86rem; color: var(--text-muted);">Jawab sebanyak mungkin operasi hitung dasar dalam 30 detik. Rekor: <strong>${stats.speedBest}</strong> poin.</p>
        </div>
        <button type="button" class="btn-primary" onclick="window.alphaApp.startMiniGame('speed')">Mainkan</button>
      </div>
      <div class="game-card">
        <div>
          <span class="level-badge badge-smp">Rumus</span>
          <h3 style="margin-top: 0.45rem;">Tebak Rumus</h3>
          <p style="font-size: 0.86rem; color: var(--text-muted);">Cocokkan rumus SD–Kuliah ke topik yang tepat dalam 30 detik. Rekor: <strong>${stats.formulaBest}</strong> poin.</p>
        </div>
        <button type="button" class="btn-primary" onclick="window.alphaApp.startMiniGame('formula')">Mainkan</button>
      </div>
      <div class="game-card">
        <div>
          <span class="level-badge badge-sma">Kilat</span>
          <h3 style="margin-top: 0.45rem;">Benar atau Salah</h3>
          <p style="font-size: 0.86rem; color: var(--text-muted);">Uji ketelitian perkalian cepat selama 30 detik. Rekor: <strong>${stats.tfBest}</strong> poin.</p>
        </div>
        <button type="button" class="btn-primary" onclick="window.alphaApp.startMiniGame('tf')">Mainkan</button>
      </div>
    `;
  }

  startMiniGame(kind) {
    this.games.stop();
    this.games.activeGame = kind;
    this.games.timeLeft = 30;
    this.games.score = 0;

    const stage = document.getElementById('activeGameStage');
    stage.style.display = 'block';
    stage.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

    const renderRound = () => {
      const q = this.games.nextQuestion(kind);
      this.games.currentQ = q;
      stage.innerHTML = `
        <div class="game-stage">
          <div style="display: flex; justify-content: space-between; font-weight: 700; font-size: 0.92rem; max-width: 520px; margin: 0 auto;">
            <span>Skor: <strong id="gameScoreVal">${this.games.score}</strong></span>
            <span>Sisa waktu: <strong id="gameTimeVal">${this.games.timeLeft}d</strong></span>
          </div>
          <div class="game-question">${this.escapeHtml(q.prompt)}</div>
          <div class="game-options">
            ${q.options.map(opt => `<button type="button" class="btn-secondary" onclick="window.alphaApp.answerMiniGame(${JSON.stringify(String(opt)).replace(/"/g, '&quot;')})">${this.escapeHtml(String(opt))}</button>`).join('')}
          </div>
          <button type="button" class="btn-tiny-del" style="margin-top: 1rem;" onclick="window.alphaApp.stopMiniGame()">Hentikan permainan</button>
        </div>
      `;
    };

    renderRound();
    this.games.timer = setInterval(() => {
      this.games.timeLeft -= 1;
      const tEl = document.getElementById('gameTimeVal');
      if (tEl) tEl.textContent = `${this.games.timeLeft}d`;
      if (this.games.timeLeft <= 5 && this.games.timeLeft > 0) this.audio.playTimerTick(true);
      if (this.games.timeLeft <= 0) this.finishMiniGame(kind);
    }, 1000);
  }

  answerMiniGame(choice) {
    const kind = this.games.activeGame;
    if (!kind || !this.games.currentQ) return;
    if (String(choice) === String(this.games.currentQ.answer)) {
      this.games.score += 10;
      this.audio.playCorrect();
    } else {
      this.audio.playIncorrect();
    }
    const q = this.games.nextQuestion(kind);
    this.games.currentQ = q;
    const stage = document.getElementById('activeGameStage');
    stage.innerHTML = `
      <div class="game-stage">
        <div style="display: flex; justify-content: space-between; font-weight: 700; font-size: 0.92rem; max-width: 520px; margin: 0 auto;">
          <span>Skor: <strong id="gameScoreVal">${this.games.score}</strong></span>
          <span>Sisa waktu: <strong id="gameTimeVal">${this.games.timeLeft}d</strong></span>
        </div>
        <div class="game-question">${this.escapeHtml(q.prompt)}</div>
        <div class="game-options">
          ${q.options.map(opt => `<button type="button" class="btn-secondary" onclick="window.alphaApp.answerMiniGame(${JSON.stringify(String(opt)).replace(/"/g, '&quot;')})">${this.escapeHtml(String(opt))}</button>`).join('')}
        </div>
        <button type="button" class="btn-tiny-del" style="margin-top: 1rem;" onclick="window.alphaApp.stopMiniGame()">Hentikan permainan</button>
      </div>
    `;
  }

  stopMiniGame() {
    this.games.stop();
    const stage = document.getElementById('activeGameStage');
    if (stage) stage.style.display = 'none';
  }

  finishMiniGame(kind) {
    const score = this.games.score;
    this.games.stop();
    const exp = Math.min(80, Math.max(10, Math.round(score * 0.6)));
    const coinReward = Math.min(35, Math.max(10, Math.round(score * 0.3)));
    this.storage.recordGameResult(kind, score, exp);
    if (this.storage.addCoins) this.storage.addCoins(coinReward);
    this.renderHeader();
    this.renderDailyTracker();
    this.renderGameCenter();
    this.renderLeaderboardTable(this.currentLbPeriod || 'daily');
    this.renderShop();
    if (this.cloud && this.cloud.isAvailable() && this.cloud.user) {
      this.cloud.pushFullState(this.storage.data);
    }
    document.getElementById('activeGameStage').innerHTML = `
      <div class="game-stage">
        <h3>Waktu habis</h3>
        <p style="font-size: 1.25rem; font-weight: 700; margin: 0.5rem 0;">Skor akhir: ${score} (+${exp} EXP)</p>
        <button type="button" class="btn-primary" onclick="window.alphaApp.startMiniGame('${kind}')">Main lagi</button>
      </div>
    `;
  }

  // --- ACHIEVEMENTS (PDF §10) ---
  renderAchievements() {
    const grid = document.getElementById('achievementsGrid');
    if (!grid) return;
    const list = this.storage.getAchievements();
    grid.innerHTML = list.map(a => `
      <div class="badge-card ${a.unlocked ? 'unlocked' : ''}">
        <span style="font-size: 0.74rem; font-weight: 800;">${a.unlocked ? 'Terbuka' : 'Belum terbuka'}</span>
        <h4>${a.name}</h4>
        <p>${a.desc}</p>
      </div>
    `).join('');
  }

  // --- DUEL 1V1 CHARACTER PICKER & SHOP ---
  renderDuelCharPicker() {
    const el = document.getElementById('duelCharPicker');
    if (!el || !window.ALPHAMATH_DUEL_CHARS) return;
    const owned = this.storage.data.profile.ownedChars || ['owl', 'cat', 'fox', 'frog'];
    const chosen = this.storage.data.profile.duelChar || 'owl';
    const outfit = this.storage.data.profile.owlOutfit || 'none';
    // Keep character positions fixed (stay) so clicking never rearranges cards
    const available = window.ALPHAMATH_DUEL_CHARS.filter(c => owned.includes(c.id));
    el.innerHTML = available.map(c => `
      <button type="button" class="duel-char-card ${chosen === c.id ? 'selected' : ''}" onclick="window.alphaApp.selectDuelChar('${c.id}')">
        ${window.renderDuelCharSvg(c.id, 62, c.id === chosen ? outfit : 'none')}
        <strong>${c.name}</strong>
        <span>${chosen === c.id ? 'Dipilih' : c.tag}</span>
      </button>
    `).join('');
  }

  renderShop() {
    const balEl = document.getElementById('shopCoinBalance');
    const grid = document.getElementById('shopItemsGrid');
    if (!grid) return;
    const coins = this.storage.data.profile.coins || 0;
    const owned = this.storage.data.profile.ownedChars || ['owl', 'cat', 'fox', 'frog'];
    const freezes = this.storage.data.profile.streakFreezes || 0;
    if (balEl) balEl.textContent = `${coins} Koin`;

    const shopChars = (window.ALPHAMATH_DUEL_CHARS || []).filter(c => c.price > 0);
    const charCards = shopChars.map(c => {
      const hasIt = owned.includes(c.id);
      return `<div class="game-card" style="align-items:center;text-align:center;">
        ${window.renderDuelCharSvg(c.id, 84, 'none')}
        <div>
          <h3>${c.name}</h3>
          <p style="font-size:0.84rem;color:var(--text-muted);">${c.desc}</p>
        </div>
        <button type="button" class="${hasIt ? 'btn-secondary' : 'btn-primary'}" ${hasIt ? 'disabled' : ''} onclick="window.alphaApp.buyItem('${c.id}', ${c.price}, 'char')">
          ${hasIt ? 'Sudah dimiliki' : `Beli · ${c.price} Koin`}
        </button>
      </div>`;
    }).join('');

    const freezeCard = `<div class="game-card" style="align-items:center;text-align:center;">
      <div style="width:84px;height:84px;border-radius:24px;background:var(--surface-blue);color:var(--ink-blue);display:flex;align-items:center;justify-content:center;font-family:var(--font-display);font-weight:700;font-size:1.5rem;">+1</div>
      <div>
        <h3>Pelindung Streak</h3>
        <p style="font-size:0.84rem;color:var(--text-muted);">Menyelamatkan streak 1 hari jika lupa belajar. Dimiliki: <strong>${freezes}</strong></p>
      </div>
      <button type="button" class="btn-primary" onclick="window.alphaApp.buyItem('freeze', 120, 'freeze')">Beli · 120 Koin</button>
    </div>`;

    grid.innerHTML = charCards + freezeCard;
  }

  buyItem(itemId, cost, type) {
    const res = this.storage.buyShopItem(itemId, cost, type);
    if (!res.ok) {
      this.showToast(res.reason, 'error');
      this.audio.playIncorrect();
      return;
    }
    this.audio.playLevelUp();
    this.showToast(type === 'char' ? 'Karakter baru berhasil dibeli!' : 'Pelindung Streak ditambahkan!');
    this.renderShop();
    this.renderDuelCharPicker();
  }

  selectDuelChar(charId) {
    this.storage.setDuelChar(charId);
    this.renderDuelCharPicker();
    this.renderOwlOutfits();
    this.audio.playClick();
  }

  showToast(message, type = 'success') {
    const el = document.getElementById('alphaToast');
    if (!el) return;
    el.textContent = message;
    el.className = `alpha-toast ${type} show`;
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => { el.classList.remove('show'); }, 2700);
  }

  getLocalDuelPlayer() {
    const prof = this.storage.data.profile || {};
    const charId = prof.duelChar || 'owl';
    const charObj = (window.ALPHAMATH_DUEL_CHARS || []).find(c => c.id === charId);
    return {
      name: prof.name || 'Pemain Alpha',
      charId,
      charName: charObj ? charObj.name : 'Alpha Owl',
      outfit: prof.owlOutfit || 'none'
    };
  }

  openDuelCodeModal(code, role = 'host') {
    this.duelLobbyCode = code;
    this.duelLobbyRole = role;
    const modal = document.getElementById('duelCodeModal');
    const title = document.getElementById('duelCodeTitle');
    const sub = document.getElementById('duelCodeSubtitle');
    const val = document.getElementById('duelCodeModalValue');
    const copyBtn = document.getElementById('btnCopyDuelCode');
    const iDef = document.getElementById('iconCopyDefault');
    const iDone = document.getElementById('iconCopyDone');
    if (title) title.textContent = role === 'guest' ? 'Gabung Room Duel' : 'Kode Room Duel';
    if (sub) sub.textContent = role === 'guest'
      ? 'Menghubungkan ke teman di room ini...'
      : 'Kirim kode ini ke teman, lalu minta teman klik Gabung.';
    if (val) val.textContent = code;
    if (copyBtn) copyBtn.classList.remove('copied');
    if (iDef) iDef.style.display = 'block';
    if (iDone) iDone.style.display = 'none';
    this.renderDuelLobby();
    if (modal) modal.style.display = 'flex';
  }

  renderDuelLobby() {
    const meEl = document.getElementById('duelLobbyMe');
    const rvEl = document.getElementById('duelLobbyRival');
    const stEl = document.getElementById('duelLobbyStatus');
    const playBtn = document.getElementById('btnStartDuelFromModal');
    const me = this.getLocalDuelPlayer();
    const opp = this.duelOpponent;

    if (meEl) {
      meEl.innerHTML = `${window.renderDuelCharSvg(me.charId, 46, me.outfit)}<strong>${this.escapeHtml(me.name)}</strong><span>Kamu</span>`;
    }
    if (rvEl) {
      if (opp) {
        rvEl.classList.remove('waiting');
        rvEl.innerHTML = `${window.renderDuelCharSvg(opp.charId || 'fox', 46, opp.outfit || 'none')}<strong>${this.escapeHtml(opp.name || 'Lawan')}</strong><span>Siap</span>`;
      } else {
        rvEl.classList.add('waiting');
        rvEl.innerHTML = `<span>${this.duelLobbyRole === 'guest' ? 'Mencari host...' : 'Menunggu lawan...'}</span>`;
      }
    }
    if (stEl) {
      if (this.duelLobbyRole === 'guest') {
        stEl.textContent = opp
          ? 'Tersambung! Menunggu host memulai duel...'
          : 'Menghubungkan ke room. Pastikan host sudah klik Buat kode.';
      } else {
        stEl.textContent = opp
          ? 'Lawan sudah bergabung! Klik tombol Mulai untuk beradu 1v1.'
          : 'Bagikan kode ke teman, atau klik Mulai untuk lawan COM.';
      }
    }
    if (playBtn) {
      const disableGuest = this.duelLobbyRole === 'guest';
      playBtn.disabled = disableGuest;
      playBtn.style.opacity = disableGuest ? '0.45' : '1';
      playBtn.title = disableGuest ? 'Menunggu host memulai' : (opp ? 'Mulai Duel 1v1' : 'Mulai vs COM');
    }
  }

  closeDuelCodeModal(keepChannel = false) {
    const modal = document.getElementById('duelCodeModal');
    if (modal) modal.style.display = 'none';
    if (!keepChannel) {
      if (this.cloud && this.cloud.duelChannel) {
        this.cloud.sendDuelEvent('leave', {});
        this.cloud.leaveDuelChannel();
      }
      this.duelOpponent = null;
      this.duelLobbyRole = null;
      this.duelLobbyCode = null;
    }
  }

  buildDuelBroadcastText(code) {
    const me = this.getLocalDuelPlayer();
    const url = `${window.location.origin || 'https://alphamath-edu.vercel.app'}/?room=${code}`;
    return [
      'Tantangan Duel Matematika 1v1 di AlphaMath!',
      `Penantang: ${me.name} (${me.charName})`,
      `Kode Room: ${code}`,
      '',
      'Cara ikut:',
      `1. Buka ${url}`,
      `2. Di menu Game, pastikan kode ${code} terisi`,
      '3. Klik tombol Gabung untuk beradu langsung 1v1!',
      'Berani adu cepat?'
    ].join('\n');
  }

  async copyDuelCode() {
    const code = document.getElementById('duelCodeModalValue')?.textContent?.trim() || '';
    const msg = this.buildDuelBroadcastText(code);
    try {
      await navigator.clipboard.writeText(msg);
      const copyBtn = document.getElementById('btnCopyDuelCode');
      const iDef = document.getElementById('iconCopyDefault');
      const iDone = document.getElementById('iconCopyDone');
      if (copyBtn) copyBtn.classList.add('copied');
      if (iDef) iDef.style.display = 'none';
      if (iDone) iDone.style.display = 'block';
      this.showToast('Pesan duel tersalin.');
    } catch (_) {
      this.showToast(`Kode room: ${code}`);
    }
    this.audio.playClick();
  }

  async shareDuelBroadcast() {
    const code = document.getElementById('duelCodeModalValue')?.textContent?.trim() || '';
    const msg = this.buildDuelBroadcastText(code);
    try {
      if (navigator.share) {
        await navigator.share({
          title: `Duel AlphaMath Room ${code}`,
          text: msg,
          url: window.location.origin
        });
        return;
      }
    } catch (err) {
      if (err && err.name === 'AbortError') return;
    }
    await this.copyDuelCode();
  }

  requireOnlineAuth(featureName) {
    if (!navigator.onLine) {
      this.showToast(`${featureName} memerlukan koneksi internet.`, 'error');
      return false;
    }
    if (!this.cloud || !this.cloud.user) {
      this.showToast(`Masuk atau buat akun untuk membuka ${featureName}.`, 'error');
      this.openOnboardingModal('login');
      return false;
    }
    return true;
  }

  createDuelRoom() {
    if (!this.requireOnlineAuth('Duel Room 1v1')) return;
    const code = String(Math.floor(100000 + Math.random() * 900000));
    const input = document.getElementById('duelCodeInput');
    if (input) input.value = code;
    this.duelOpponent = null;
    this.audio.playClick();
    this.openDuelCodeModal(code, 'host');
    this.connectDuelChannel(code, 'host');
  }

  joinDuelRoom() {
    if (!this.requireOnlineAuth('Duel Room 1v1')) return;
    const input = document.getElementById('duelCodeInput');
    const code = (input?.value || '').replace(/\D/g, '').slice(0, 6);
    if (code.length !== 6) {
      this.showToast('Masukkan kode room 6 digit dulu ya.', 'error');
      if (input) input.focus();
      return;
    }
    if (input) input.value = code;
    this.duelOpponent = null;
    this.audio.playClick();
    this.openDuelCodeModal(code, 'guest');
    this.connectDuelChannel(code, 'guest');
  }

  connectDuelChannel(code, role) {
    if (!this.cloud || !this.cloud.joinDuelChannel) {
      this.showToast('Koneksi duel realtime tidak tersedia.', 'error');
      return;
    }
    this.cloud.joinDuelChannel(code, (event, payload) => {
      if (event === 'status' && payload.status === 'SUBSCRIBED') {
        if (role === 'guest') {
          this.cloud.sendDuelEvent('join', { player: this.getLocalDuelPlayer() });
        }
        return;
      }
      if (event === 'join' && role === 'host') {
        this.duelOpponent = payload.player || null;
        this.renderDuelLobby();
        this.showToast(`${this.duelOpponent?.name || 'Lawan'} bergabung ke room!`);
        this.audio.playCorrect();
        this.cloud.sendDuelEvent('welcome', {
          player: this.getLocalDuelPlayer(),
          duelMode: this.selectedDuelMode || 'adu-cepat',
          difficulty: this.selectedDuelDiff || 'easy'
        });
        return;
      }
      if (event === 'welcome' && role === 'guest') {
        this.duelOpponent = payload.player || null;
        if (payload.duelMode) this.selectedDuelMode = payload.duelMode;
        if (payload.difficulty) this.selectedDuelDiff = payload.difficulty;
        this.renderDuelLobby();
        this.showToast(`Terhubung dengan ${this.duelOpponent?.name || 'Host'}!`);
        this.audio.playCorrect();
        return;
      }
      if (event === 'start' && role === 'guest') {
        this.closeDuelCodeModal(true);
        this.startLivePvpSession({
          code,
          duelMode: payload.duelMode || 'adu-cepat',
          difficulty: payload.difficulty || 'easy',
          questions: payload.questions || [],
          opponent: payload.host || this.duelOpponent
        });
        return;
      }
      if (event === 'answer' && this.activeSession && this.activeSession.isLivePvp) {
        if (typeof payload.myScore === 'number') {
          this.activeSession.rivalScore = payload.myScore;
          this.updateDuelBannerNeutral(this.activeSession.myScore, this.activeSession.rivalScore, 'neutral');
        }
        if (payload.autoSkip && payload.index === this.activeSession.currentIndex) {
          this.showToast('Lawan menjawab lebih dulu! Lanjut soal berikutnya.');
          this.advanceDuelQuestion();
        }
        return;
      }
      if (event === 'leave') {
        if (this.activeSession && this.activeSession.isLivePvp) {
          this.showToast('Lawan keluar dari duel.');
        } else {
          this.duelOpponent = null;
          this.renderDuelLobby();
          this.showToast('Lawan meninggalkan room.');
        }
      }
    });
  }

  startDuelFromLobby() {
    const code = this.duelLobbyCode || (document.getElementById('duelCodeInput')?.value || '').replace(/\D/g, '').slice(0, 6);
    if (this.duelLobbyRole === 'guest') {
      this.showToast('Menunggu host memulai duel...');
      return;
    }
    if (this.duelOpponent && code.length === 6) {
      const duelMode = this.selectedDuelMode || 'adu-cepat';
      const difficulty = this.selectedDuelDiff || 'easy';
      const qCount = duelMode === 'cerdas-cermat' ? 10 : 8;
      const questions = window.pickDuelBankQuestions
        ? window.pickDuelBankQuestions(difficulty, qCount, `${code}-${difficulty}-${Date.now()}`)
        : window.generateDuelQuestions(code).questions;
      const host = this.getLocalDuelPlayer();
      const opp = this.duelOpponent;
      this.cloud.sendDuelEvent('start', { duelMode, difficulty, questions, host });
      this.closeDuelCodeModal(true);
      this.startLivePvpSession({ code, duelMode, difficulty, questions, opponent: opp });
      return;
    }
    this.closeDuelCodeModal(false);
    this.startDuelRoom(false);
  }

  startLivePvpSession({ code, duelMode, difficulty, questions, opponent }) {
    const me = this.getLocalDuelPlayer();
    const opp = opponent || { name: 'Lawan', charId: 'fox', charName: 'Berry Fox', outfit: 'none' };
    this.activeSession = {
      levelId: 0,
      levelTitle: `${duelMode === 'cerdas-cermat' ? 'Cerdas Cermat' : 'Adu Cepat'} · ${difficulty.toUpperCase()}`,
      tier: `Room ${code}`,
      grade: difficulty,
      mode: 'duel',
      duelMode,
      difficulty,
      vsCom: false,
      isLivePvp: true,
      duelCode: code,
      myCharId: me.charId,
      rivalCharId: opp.charId || 'fox',
      rivalCharName: opp.name || opp.charName || 'Lawan',
      rivalOutfit: opp.outfit || 'none',
      myScore: 0,
      rivalScore: 0,
      questions,
      currentIndex: 0,
      userAnswers: new Array(questions.length).fill(null),
      startTime: Date.now(),
      durationSeconds: duelMode === 'cerdas-cermat' ? 120 : 100,
      formula: []
    };
    this.openSessionModal();
  }

  setDuelMode(mode) {
    this.selectedDuelMode = mode;
    document.querySelectorAll('[data-duel-mode]').forEach(b => {
      b.classList.toggle('active', b.dataset.duelMode === mode);
    });
    this.audio.playClick();
  }

  setDuelDifficulty(diff) {
    this.selectedDuelDiff = diff;
    document.querySelectorAll('[data-duel-diff]').forEach(b => {
      b.classList.toggle('active', b.dataset.duelDiff === diff);
    });
    this.audio.playClick();
  }

  startDuelRoom(vsCom = false) {
    if (!vsCom && !this.requireOnlineAuth('Duel Room 1v1')) return;
    const input = document.getElementById('duelCodeInput');
    const duelMode = this.selectedDuelMode || 'adu-cepat';
    const difficulty = this.selectedDuelDiff || 'easy';
    let code = (input?.value || '').replace(/\D/g, '').slice(0, 6);
    if (vsCom || code.length < 6) {
      code = String(Math.floor(100000 + Math.random() * 900000));
      if (!vsCom && input) input.value = code;
    }

    const qCount = duelMode === 'cerdas-cermat' ? 10 : 8;
    const questions = window.pickDuelBankQuestions
      ? window.pickDuelBankQuestions(difficulty, qCount, vsCom ? '' : `${code}-${difficulty}`)
      : window.generateDuelQuestions(code).questions;

    const myCharId = this.storage.data.profile.duelChar || 'owl';
    const rivals = window.ALPHAMATH_DUEL_CHARS.filter(c => c.id !== myCharId);
    const rivalChar = rivals[Number(code) % rivals.length] || rivals[0];

    const comSpeedMap = { easy: [6500, 9000, 0.55], medium: [4800, 7200, 0.68], hard: [3600, 5600, 0.80], expert: [2800, 4400, 0.88] };
    const [comMin, comMax, comAcc] = comSpeedMap[difficulty] || comSpeedMap.easy;

    this.activeSession = {
      levelId: 0,
      levelTitle: `${duelMode === 'cerdas-cermat' ? 'Cerdas Cermat' : 'Adu Cepat'} · ${difficulty.toUpperCase()}`,
      tier: vsCom ? 'vs COM' : `Room ${code}`,
      grade: difficulty,
      mode: 'duel',
      duelMode,
      difficulty,
      vsCom,
      duelCode: code,
      myCharId,
      rivalCharId: rivalChar.id,
      rivalCharName: vsCom ? `COM ${rivalChar.name}` : rivalChar.name,
      myScore: 0,
      rivalScore: 0,
      comMin,
      comMax,
      comAcc,
      questions,
      currentIndex: 0,
      userAnswers: new Array(questions.length).fill(null),
      startTime: Date.now(),
      durationSeconds: duelMode === 'cerdas-cermat' ? 120 : 100,
      formula: []
    };
    this.openSessionModal();
  }

  scheduleComTurn() {
    this.clearComTurn();
    const sess = this.activeSession;
    if (!sess || sess.mode !== 'duel' || sess.duelMode !== 'adu-cepat' || sess.isLivePvp) return;
    const delay = Math.floor(sess.comMin + Math.random() * (sess.comMax - sess.comMin));
    this.comTimer = setTimeout(() => {
      if (!this.activeSession || this.activeSession.mode !== 'duel') return;
      const isComCorrect = Math.random() < sess.comAcc;
      if (isComCorrect) sess.rivalScore += 20;
      this.updateDuelBannerNeutral(sess.myScore, sess.rivalScore, 'neutral');
      // Auto-skip to next question because rival buzzed first!
      this.advanceDuelQuestion(false);
    }, delay);
  }

  clearComTurn() {
    if (this.comTimer) {
      clearTimeout(this.comTimer);
      this.comTimer = null;
    }
  }

  updateDuelBannerNeutral(myPts, rivalPts, state = 'neutral') {
    const myEl = document.getElementById('duelMyScore');
    const rvEl = document.getElementById('duelRivalScore');
    const barEl = document.getElementById('duelTugFill');
    const sMe = document.getElementById('duelSvgMe');
    const sRv = document.getElementById('duelSvgRival');
    const fMe = document.getElementById('duelFighterMe');
    const fRv = document.getElementById('duelFighterRival');
    const cap = document.getElementById('duelStatusCaption');

    if (myEl) myEl.textContent = String(myPts);
    if (rvEl) rvEl.textContent = String(rivalPts);
    if (barEl) {
      const total = myPts + rivalPts;
      barEl.style.transform = `scaleX(${total > 0 ? myPts / total : 0.5})`;
    }
    if (sMe && sRv && fMe && fRv) {
      fMe.classList.remove('show-panic');
      fRv.classList.remove('show-panic');
      sMe.classList.remove('anim-panic', 'anim-jump', 'anim-shake');
      sRv.classList.remove('anim-panic', 'anim-jump', 'anim-shake');
      if (state === 'neutral') {
        void sMe.offsetWidth;
        sMe.classList.add('anim-jump');
        sRv.classList.add('anim-jump');
        if (cap) cap.textContent = 'Soal terkunci! Lanjut berikutnya...';
      }
    }
  }

  advanceDuelQuestion() {
    this.clearComTurn();
    const sess = this.activeSession;
    if (!sess) return;
    if (sess.currentIndex >= sess.questions.length - 1) {
      this.submitSession();
      return;
    }
    sess.currentIndex += 1;
    this.lastAnswerTimestamp = Date.now();
    this.renderCurrentQuestion();
    this.scheduleComTurn();
  }

  // --- PRACTICE / EXAM / DAILY QUIZ SESSION ---
  startSession(levelId, mode) {
    const level = this.curriculum.find(l => l.id === parseInt(levelId, 10));
    if (!level) return;
    const state = this.storage.getLevelState(level.id);
    if (!state.unlocked) { this.showToast('Level ini masih terkunci. Selesaikan ujian level sebelumnya.', 'error'); return; }
    if (mode === 'exam') {
      if (!this.requireOnlineAuth('Ujian Level')) return;
      if (state.practiceScore < level.requiredPracticeScore) { this.showToast(`Capai nilai latihan minimal ${level.requiredPracticeScore} dulu.`, 'error'); return; }
      if (state.examCompleted) { this.showToast('Ujian level ini sudah selesai (1 kali).', 'error'); return; }
    }

    if (!this.audio.isMusicPlaying) {
      this.audio.startMusic();
      const musicBtn = document.getElementById('btnMusicToggle');
      if (musicBtn) {
        musicBtn.classList.add('active');
        musicBtn.setAttribute('aria-pressed', 'true');
        const label = musicBtn.querySelector('.audio-label');
        if (label) label.textContent = 'Musik: Nyala';
      }
    }

    const baseQs = mode === 'practice' ? level.practiceQuestions : level.examQuestions;
    // Shuffle practice questions so repeating feels fresh
    const questions = mode === 'practice'
      ? [...baseQs].sort(() => Math.random() - 0.5)
      : baseQs;
    this.activeSession = {
      levelId: level.id,
      levelTitle: level.title,
      tier: level.tier,
      grade: level.grade,
      mode,
      questions,
      currentIndex: 0,
      userAnswers: new Array(questions.length).fill(null),
      startTime: Date.now(),
      durationSeconds: level.examDurationSeconds,
      formula: level.formula
    };
    this.openSessionModal();
  }

  startDailyQuizSession() {
    if (!this.requireOnlineAuth('Kuis Harian')) return;
    const questions = [
      { type: "mcq", question: "Berapakah hasil dari 125 + 375 ÷ 25?", options: ["20", "140", "150", "200"], answer: 1, explanation: "375 ÷ 25 = 15; 125 + 15 = 140" },
      { type: "essay", question: "Hitunglah nilai x jika 3x - 12 = 24:", answer: "12", acceptedAnswers: ["12", "x=12"], explanation: "3x = 36 → x = 12" },
      { type: "mcq", question: "Sebuah segitiga siku-siku memiliki sisi 5 cm dan 12 cm. Berapakah sisi miringnya?", options: ["13 cm", "15 cm", "17 cm", "20 cm"], answer: 0, explanation: "c = √(5² + 12²) = √169 = 13 cm" },
      { type: "essay", question: "Berapakah nilai dari 2³ × 5² =", answer: "200", acceptedAnswers: ["200"], explanation: "8 × 25 = 200" },
      { type: "mcq", question: "Berapakah turunan pertama f'(x) dari f(x) = 4x² + 7x di x = 2?", options: ["15", "23", "25", "30"], answer: 1, explanation: "f'(x) = 8x + 7. Untuk x = 2: 16 + 7 = 23" }
    ];
    this.activeSession = {
      levelId: 0,
      levelTitle: "Kuis Matematika Harian",
      tier: "Harian",
      grade: "Tantangan Harian",
      mode: "daily-quiz",
      questions,
      currentIndex: 0,
      userAnswers: new Array(questions.length).fill(null),
      startTime: Date.now(),
      durationSeconds: 300,
      formula: ["Operasi hitung campuran", "Teorema Pythagoras", "Turunan dasar kalkulus"]
    };
    this.openSessionModal();
  }

  openSessionModal() {
    const modal = document.getElementById('sessionModal');
    const sess = this.activeSession;
    const isExam = sess.mode === 'exam';

    document.getElementById('modalLevelBadge').textContent = `${sess.tier} • ${sess.mode === 'duel' ? sess.duelCode : 'Level ' + sess.levelId}`;
    document.getElementById('modalSessionMode').textContent = isExam ? 'Ujian (ber-timer)' : (sess.mode === 'duel' ? 'Duel 1v1' : (sess.mode === 'daily-quiz' ? 'Kuis Harian' : 'Latihan (tanpa timer)'));
    document.getElementById('modalLevelTitle').textContent = sess.levelTitle;
    document.getElementById('modalExamTimerBar').style.display = (isExam || sess.mode === 'duel') ? 'flex' : 'none';

    if (isExam || sess.mode === 'duel') {
      this.timerSecondsRemaining = sess.durationSeconds;
      this.lastAnswerTimestamp = Date.now();
      this.updateTimerDisplay();
      const timerLabel = document.querySelector('#modalExamTimerBar .timer-left span');
      if (timerLabel) timerLabel.textContent = sess.mode === 'duel' ? 'Sisa waktu duel' : 'Sisa waktu ujian';
      this.startExamTimer();
      if (sess.mode === 'duel' && this.audio.startDuelMusic) {
        this.audio.startDuelMusic();
      }
    } else {
      this.stopExamTimer();
    }

    const formulaBox = document.getElementById('modalFormulaList');
    if (sess.mode === 'duel') {
      formulaBox.innerHTML = '';
      const drawer = formulaBox.closest('.formula-drawer');
      if (drawer) {
        const myOutfit = this.storage.data.profile.owlOutfit || 'none';
        const myChar = window.ALPHAMATH_DUEL_CHARS.find(c => c.id === sess.myCharId) || window.ALPHAMATH_DUEL_CHARS[0];
        drawer.outerHTML = `
          <div id="duelVsBanner" class="duel-vs-banner">
            <div class="duel-fighter" id="duelFighterMe">
              <span class="duel-panic-bubble" aria-hidden="true">!</span>
              <span class="duel-fighter-svg" id="duelSvgMe">${window.renderDuelCharSvg(myChar.id, 66, myOutfit)}</span>
              <span class="duel-fighter-name">${this.escapeHtml(this.storage.data.profile.name)} (${myChar.name})</span>
              <span class="duel-fighter-score" id="duelMyScore">0</span>
            </div>
            <div class="duel-vs-center">
              <span class="duel-vs-pill">VS · Room ${sess.duelCode}</span>
              <div class="duel-tug-bar"><div class="duel-tug-fill" id="duelTugFill" style="width: 100%; transform: scaleX(0.5);"></div></div>
              <span id="duelStatusCaption" style="font-size: 0.76rem; color: var(--text-muted); display: block; margin-top: 0.3rem;">Jawab cepat untuk unggul!</span>
            </div>
            <div class="duel-fighter" id="duelFighterRival">
              <span class="duel-panic-bubble" aria-hidden="true">!</span>
              <span class="duel-fighter-svg rival" id="duelSvgRival">${window.renderDuelCharSvg(sess.rivalCharId, 66, sess.rivalOutfit || 'none')}</span>
              <span class="duel-fighter-name">Lawan (${sess.rivalCharName})</span>
              <span class="duel-fighter-score" id="duelRivalScore">0</span>
            </div>
          </div>`;
      }
    } else {
      formulaBox.innerHTML = sess.formula.map(f => `<li>${f}</li>`).join('');
    }
    if (sess.mode === 'duel') {
      document.getElementById('modalSessionFooter').style.display = 'none';
      this.scheduleComTurn();
    } else {
      document.getElementById('modalSessionFooter').style.display = 'flex';
    }
    this.renderCurrentQuestion();
    modal.style.display = 'flex';
  }

  startExamTimer() {
    this.stopExamTimer();
    this.timerInterval = setInterval(() => {
      this.timerSecondsRemaining--;
      if (this.timerSecondsRemaining <= 20 && this.timerSecondsRemaining > 0) this.audio.playTimerTick(true);
      else if (this.timerSecondsRemaining % 5 === 0 && this.timerSecondsRemaining > 0) this.audio.playTimerTick(false);
      this.updateTimerDisplay();

      // Duel panic state: both characters panic if time <= 20s OR no answer for > 7s
      if (this.activeSession && this.activeSession.mode === 'duel') {
        const idleMs = Date.now() - (this.lastAnswerTimestamp || Date.now());
        const shouldPanic = this.timerSecondsRemaining <= 20 || idleMs > 7000;
        const fMe = document.getElementById('duelFighterMe');
        const fRv = document.getElementById('duelFighterRival');
        const sMe = document.getElementById('duelSvgMe');
        const sRv = document.getElementById('duelSvgRival');
        const cap = document.getElementById('duelStatusCaption');
        if (fMe && fRv && sMe && sRv) {
          fMe.classList.toggle('show-panic', shouldPanic);
          fRv.classList.toggle('show-panic', shouldPanic);
          if (shouldPanic && !sMe.classList.contains('anim-jump') && !sMe.classList.contains('anim-shake')) {
            sMe.classList.add('anim-panic');
            sRv.classList.add('anim-panic');
            if (cap) cap.textContent = this.timerSecondsRemaining <= 20 ? 'Waktu hampir habis! Cepat!' : 'Keduanya panik belum menjawab!';
          } else if (!shouldPanic) {
            sMe.classList.remove('anim-panic');
            sRv.classList.remove('anim-panic');
          }
        }
      }

      if (this.timerSecondsRemaining <= 0) {
        this.stopExamTimer();
        this.showToast('Waktu habis. Jawaban dikumpulkan otomatis.', 'error');
        this.submitSession();
      }
    }, 1000);
  }

  stopExamTimer() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
    this.clearComTurn();
    if (this.audio && this.audio.stopDuelMusic) {
      this.audio.stopDuelMusic();
    }
  }

  updateTimerDisplay() {
    const el = document.getElementById('modalTimerValue');
    const bar = document.getElementById('modalExamTimerBar');
    if (!el) return;
    const mins = Math.floor(this.timerSecondsRemaining / 60);
    const secs = this.timerSecondsRemaining % 60;
    el.textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    const isLow = this.timerSecondsRemaining <= 20;
    el.classList.toggle('urgent', isLow);
    if (bar) bar.classList.toggle('alert-low', isLow);
  }

  renderCurrentQuestion() {
    const sess = this.activeSession;
    const q = sess.questions[sess.currentIndex];
    const total = sess.questions.length;
    document.getElementById('questionCounterText').textContent = `Soal ${sess.currentIndex + 1} dari ${total}`;
    document.getElementById('questionPromptText').textContent = q.question;

    const container = document.getElementById('questionAnswerContainer');
    const saved = sess.userAnswers[sess.currentIndex];
    if (q.type === 'mcq') {
      const letters = ['A', 'B', 'C', 'D'];
      container.innerHTML = `<div class="mcq-options-grid">${q.options.map((opt, idx) => `
        <button type="button" class="mcq-option-btn ${saved === idx ? 'selected' : ''}" onclick="window.alphaApp.selectMcqOption(${idx})">
          <span class="option-letter">${letters[idx]}</span>
          <span class="option-text">${opt}</span>
        </button>`).join('')}</div>`;
    } else {
      container.innerHTML = `
        <label for="essayAnswerInput" class="essay-label">Ketik jawaban akhir Anda:</label>
        <input type="text" id="essayAnswerInput" class="essay-input" placeholder="Contoh: 42 atau x=5" value="${saved !== null ? this.escapeHtml(String(saved)) : ''}" oninput="window.alphaApp.updateEssayInput(this.value)" />
      `;
    }

    document.getElementById('btnPrevQuestion').disabled = sess.currentIndex === 0;
    document.getElementById('btnNextQuestion').style.display = sess.currentIndex === total - 1 ? 'none' : 'inline-flex';
    document.getElementById('btnSubmitSession').style.display = sess.currentIndex === total - 1 ? 'inline-flex' : 'none';
  }

  selectMcqOption(idx) {
    const sess = this.activeSession;
    if (!sess) return;
    const elapsedSec = Math.max(0, (Date.now() - (this.lastAnswerTimestamp || Date.now())) / 1000);
    sess.userAnswers[sess.currentIndex] = idx;
    this.lastAnswerTimestamp = Date.now();
    if (sess.mode === 'duel') {
      this.clearComTurn();
      const q = sess.questions[sess.currentIndex];
      const isRight = idx === q.answer;
      if (sess.duelMode === 'cerdas-cermat') {
        // Cerdas Cermat (10 Soal · Bonus Waktu): faster correct answer = higher points (8 to 20 pts per question)
        if (isRight) {
          const speedPts = Math.max(8, Math.round(20 - Math.max(0, elapsedSec - 1) * 1.2));
          sess.myScore += speedPts;
        }
        if (!sess.isLivePvp && Math.random() < sess.comAcc) {
          const rivalSec = (sess.comMin + Math.random() * (sess.comMax - sess.comMin)) / 1000;
          const rivalPts = Math.max(8, Math.round(20 - Math.max(0, rivalSec - 1) * 1.2));
          sess.rivalScore += rivalPts;
        }
        if (sess.isLivePvp && this.cloud) {
          this.cloud.sendDuelEvent('answer', { index: sess.currentIndex, myScore: sess.myScore, autoSkip: false });
        }
      } else {
        // Adu Cepat (Rebutan & Auto-Skip): fixed 20 pts when you buzz in correctly
        if (isRight) sess.myScore += 20;
        if (sess.isLivePvp && this.cloud) {
          this.cloud.sendDuelEvent('answer', { index: sess.currentIndex, myScore: sess.myScore, isCorrect: isRight, autoSkip: true });
        }
      }
      // Neutral hop animation (NO spoiler of right/wrong during duel!)
      this.audio.playClick();
      this.updateDuelBannerNeutral(sess.myScore, sess.rivalScore, 'neutral');
      setTimeout(() => this.advanceDuelQuestion(), 260);
      return;
    }
    this.audio.playClick();
    this.renderCurrentQuestion();
  }

  updateEssayInput(val) {
    if (this.activeSession) this.activeSession.userAnswers[this.activeSession.currentIndex] = val.trim();
  }

  navigateQuestion(dir) {
    const newIdx = this.activeSession.currentIndex + dir;
    if (newIdx >= 0 && newIdx < this.activeSession.questions.length) {
      this.activeSession.currentIndex = newIdx;
      this.audio.playClick();
      this.renderCurrentQuestion();
    }
  }

  submitSession() {
    if (!this.activeSession) return;
    const sess = this.activeSession;
    const requiresOnlineSubmit = sess.mode === 'exam' || sess.mode === 'daily-quiz' || (sess.mode === 'duel' && !sess.vsCom);
    if (requiresOnlineSubmit && !navigator.onLine) {
      this.showToast('Koneksi terputus. Sambungkan internet untuk mengirim hasil.', 'error');
      return;
    }
    this.stopExamTimer();
    const essayEl = document.getElementById('essayAnswerInput');
    if (essayEl && sess.questions[sess.currentIndex].type === 'essay') {
      sess.userAnswers[sess.currentIndex] = essayEl.value.trim();
    }
    let correctCount = 0;
    sess.questions.forEach((q, idx) => {
      const uAns = sess.userAnswers[idx];
      if (q.type === 'mcq') {
        if (uAns === q.answer) correctCount++;
      } else {
        const clean = (uAns || '').toString().toLowerCase().trim().replace(/\s+/g, '');
        const target = (q.answer || '').toString().toLowerCase().trim().replace(/\s+/g, '');
        const matched = clean === target || (q.acceptedAnswers || []).some(a => a.toString().toLowerCase().trim().replace(/\s+/g, '') === clean);
        if (matched) correctCount++;
      }
    });

    const score = sess.mode === 'duel' ? sess.myScore : Math.round((correctCount / sess.questions.length) * 100);
    const durationSeconds = Math.round((Date.now() - sess.startTime) / 1000);
    const expEarned = sess.mode === 'practice' ? Math.round(25 + (score / 100) * 35) : Math.round(60 + (score / 100) * 90);
    // Reward Alpha Coins across ALL learning & duel modes (no pay-to-win)
    let coinsEarned = 15;
    if (sess.mode === 'practice') coinsEarned = score >= 75 ? 30 : 15;
    else if (sess.mode === 'exam') coinsEarned = score >= 70 ? 80 : 25;
    else if (sess.mode === 'daily-quiz') coinsEarned = score >= 60 ? 60 : 20;
    else if (sess.mode === 'duel') coinsEarned = score > (sess.rivalScore || 0) ? 40 : 15;
    if (this.storage.addCoins) this.storage.addCoins(coinsEarned);

    let storageResult = null;
    if (sess.mode === 'practice') storageResult = this.storage.recordPracticeResult(sess.levelId, score, expEarned, durationSeconds);
    else if (sess.mode === 'exam') storageResult = this.storage.recordExamResult(sess.levelId, score, expEarned, durationSeconds);
    else storageResult = this.storage.recordDailyQuizResult(score, expEarned, durationSeconds);

    if (score >= 70) {
      if (storageResult?.expResult?.leveledUp) this.audio.playLevelUp();
      else this.audio.playCorrect();
    } else if (sess.mode === 'duel' && this.audio.playLoseTone) {
      this.audio.playLoseTone();
    } else {
      this.audio.playIncorrect();
    }

    this.renderHeader();
    this.renderDailyTracker();
    this.renderHomeView();
    this.renderLevelsGrid();
    this.renderLeaderboardTable(this.currentLbPeriod || 'daily');
    this.renderShop();
    if (this.cloud && this.cloud.isAvailable() && this.cloud.user) {
      this.cloud.pushFullState(this.storage.data);
    }
    this.showSessionResultView(score, correctCount, sess.questions.length, expEarned, durationSeconds, storageResult);
  }

  showSessionResultView(score, correctCount, total, expEarned, durationSeconds, storageResult) {
    const sess = this.activeSession;
    const isExam = sess.mode === 'exam';
    const isPassed = score >= (isExam ? 70 : 75);
    const timeFormatted = `${String(Math.floor(durationSeconds / 60)).padStart(2, '0')}:${String(durationSeconds % 60).padStart(2, '0')}`;

    let certDataUrl = null;
    if (isExam && isPassed) {
      const prof = this.storage.data.profile;
      certDataUrl = this.cert.generateCertificateDataUrl({
        userName: prof.name,
        userLevel: prof.level,
        frameTierName: this.storage.getAvatarFrameTier(prof.level).name,
        levelId: sess.levelId,
        levelTitle: sess.levelTitle,
        tier: sess.tier,
        score,
        correctCount,
        totalQuestions: total,
        timeSpent: timeFormatted
      });
    }

    const myOutfit = this.storage.data.profile.owlOutfit || 'none';
    const rivalFinal = sess.mode === 'duel' ? sess.rivalScore : 60;
    const isWin = score > rivalFinal;
    const isDraw = score === rivalFinal;
    const confettiDots = isWin
      ? [
          { left: '10%', bg: '#F4D35E', delay: '0s' },
          { left: '24%', bg: '#B84A27', delay: '0.25s' },
          { left: '42%', bg: '#56B4E9', delay: '0.5s' },
          { left: '66%', bg: '#FF8FA3', delay: '0.15s' },
          { left: '84%', bg: '#2E7D5B', delay: '0.4s' }
        ].map(d => `<span class="duel-confetti-dot" style="left:${d.left};top:6px;background:${d.bg};animation-delay:${d.delay};"></span>`).join('')
      : '';
    const duelBannerHtml = sess.mode === 'duel' ? `
      <div class="duel-pov-box ${isWin ? 'win' : (isDraw ? '' : 'lose')}">
        ${confettiDots}
        <h3 style="font-size:1.35rem;margin-bottom:0.35rem;">${isWin ? 'Kamu Menang!' : (isDraw ? 'Hasil Seri!' : 'Kamu Kalah Kali Ini')}</h3>
        <div class="duel-pov-hero">
          ${window.renderDuelCharSvg(sess.myCharId, 92, myOutfit)}
        </div>
        <p style="font-size:0.9rem;font-weight:700;margin-top:0.2rem;">Room ${sess.duelCode} · Skormu ${score} vs ${sess.rivalCharName} ${rivalFinal}</p>
        <p style="font-size:0.8rem;opacity:0.85;">${isWin ? 'Bagikan hasil duelmu ke teman!' : 'Coba lagi duelnya untuk mengalahkan lawan!'}</p>
      </div>` : '';

    let duelImgUrl = null;
    if (sess.mode === 'duel' && this.cert.generateDuelResultDataUrl) {
      const myCharObj = (window.ALPHAMATH_DUEL_CHARS || []).find(c => c.id === sess.myCharId);
      duelImgUrl = this.cert.generateDuelResultDataUrl({
        userName: this.storage.data.profile.name,
        myCharName: myCharObj ? myCharObj.name : 'Alpha Owl',
        myScore: score,
        rivalName: sess.rivalCharName,
        rivalScore: rivalFinal,
        roomCode: sess.duelCode
      });
    }

    document.getElementById('modalSessionBody').innerHTML = `
      <div class="result-screen">
        ${duelBannerHtml}
        <div class="result-score-gauge ${isPassed ? 'passed' : 'failed'}">
          <span class="gauge-val">${score}</span>
          <span class="gauge-label">Skor / 100</span>
        </div>
        <h2 class="result-title">${isPassed ? 'Selesai dengan baik' : 'Perlu latihan lagi'}</h2>
        <p class="result-subtitle">${sess.mode === 'practice' ? 'Latihan bisa diulang kapan saja sampai Anda yakin.' : (isPassed ? 'Ujian selesai dan level berikutnya sudah terbuka.' : 'Nilai ujian belum mencapai batas lulus 70.')}</p>
        <div class="result-stats-row">
          <div class="stat-item-box"><span class="stat-val">${correctCount} / ${total}</span><span class="stat-lbl">Jawaban benar</span></div>
          <div class="stat-item-box"><span class="stat-val">+${expEarned} EXP</span><span class="stat-lbl">EXP didapat</span></div>
          <div class="stat-item-box"><span class="stat-val">${timeFormatted}</span><span class="stat-lbl">Waktu tempuh</span></div>
        </div>
        ${storageResult?.expResult?.leveledUp ? `
          <div style="background-color: var(--surface-yellow); color: var(--ink-yellow); border-radius: var(--radius-md); padding: 0.9rem; margin-bottom: 1.15rem;">
            <strong>Naik ke Level ${storageResult.expResult.newLevel}</strong> — Bingkai baru: ${storageResult.expResult.avatarFrame.name}
          </div>` : ''}
        ${duelImgUrl ? `
          <div class="cert-preview-wrap">
            <h4 style="margin-bottom: 0.7rem;">Kartu hasil duel</h4>
            <img src="${duelImgUrl}" alt="Kartu hasil duel AlphaMath" class="cert-preview-img" />
            <div class="icon-action-row">
              <button type="button" class="btn-icon-action primary" onclick="window.alphaApp.downloadDuelImg('${duelImgUrl}', '${sess.duelCode}')" aria-label="Simpan gambar" title="Simpan gambar">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
              </button>
              <button type="button" class="btn-icon-action" onclick="window.alphaApp.shareDuelImg('${duelImgUrl}', '${sess.duelCode}', ${score}, '${sess.rivalCharName}', ${rivalFinal})" aria-label="Bagikan gambar" title="Bagikan">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"></circle><circle cx="6" cy="12" r="3"></circle><circle cx="18" cy="19" r="3"></circle><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line></svg>
              </button>
            </div>
          </div>` : ''}
        ${certDataUrl ? `
          <div class="cert-preview-wrap">
            <h4 style="margin-bottom: 0.7rem;">Gambar hasil ujian</h4>
            <img src="${certDataUrl}" alt="Gambar hasil ujian AlphaMath" class="cert-preview-img" />
            <div class="icon-action-row">
              <button type="button" class="btn-icon-action primary" onclick="window.alphaApp.downloadExamCert('${certDataUrl}', ${sess.levelId})" aria-label="Unduh PNG" title="Unduh PNG">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
              </button>
              <button type="button" class="btn-icon-action" onclick="window.alphaApp.shareExamCert('${certDataUrl}', ${sess.levelId}, ${score})" aria-label="Bagikan gambar" title="Bagikan">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"></circle><circle cx="6" cy="12" r="3"></circle><circle cx="18" cy="19" r="3"></circle><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line></svg>
              </button>
            </div>
          </div>` : ''}
        <div style="margin-top: 1.25rem; text-align: left;">
          <h4 style="margin-bottom: 0.65rem;">Pembahasan jawaban</h4>
          <div style="display: flex; flex-direction: column; gap: 0.6rem;">
            ${sess.questions.map((q, idx) => {
              const uAns = sess.userAnswers[idx];
              const isCor = q.type === 'mcq' ? uAns === q.answer : (uAns || '').toString().toLowerCase().trim() === (q.answer || '').toString().toLowerCase().trim();
              return `<div class="review-card ${isCor ? 'correct' : 'incorrect'}">
                <p style="font-weight: 700; font-size: 0.92rem;">${idx + 1}. ${q.question}</p>
                <p style="font-size: 0.84rem; font-weight: 700; color: ${isCor ? 'var(--ink-mint)' : 'var(--ink-danger)'};">${isCor ? 'Benar' : 'Salah'} — ${q.explanation}</p>
              </div>`;
            }).join('')}
          </div>
        </div>
        <div style="margin-top: 1.5rem;">
          <button type="button" class="btn-primary" onclick="window.alphaApp.closeSessionModal()">Tutup</button>
        </div>
      </div>
    `;
    document.getElementById('modalSessionFooter').style.display = 'none';
  }

  downloadExamCert(url, id) { this.cert.downloadImage(url, `alphamath-level-${id}.png`); this.audio.playClick(); }
  shareExamCert(url, id, score) { this.cert.shareImage(url, `Hasil Ujian AlphaMath Level ${id}`, `Skor saya ${score}/100 di AlphaMath.`); this.audio.playClick(); }
  downloadDuelImg(url, code) { this.cert.downloadImage(url, `alphamath-duel-${code}.png`); this.audio.playClick(); }
  shareDuelImg(url, code, myScore, rivalName, rivalScore) {
    const status = myScore > rivalScore ? `menang dari ${rivalName}` : (myScore === rivalScore ? `seri melawan ${rivalName}` : `kalah dari ${rivalName}`);
    this.cert.shareImage(url, `Hasil Duel AlphaMath Room ${code}`, `Saya meraih ${myScore} poin (${status}) di Room ${code}! Berani coba di ${window.location.origin}?`);
    this.audio.playClick();
  }

  closeSessionModal() {
    this.stopExamTimer();
    this.clearComTurn();
    if (this.activeSession && this.activeSession.isLivePvp && this.cloud) {
      this.cloud.sendDuelEvent('leave', {});
      this.cloud.leaveDuelChannel();
    }
    this.activeSession = null;
    document.getElementById('sessionModal').style.display = 'none';
    document.getElementById('modalSessionFooter').style.display = 'flex';
    document.getElementById('modalSessionBody').innerHTML = `
      <div id="modalExamTimerBar" class="exam-timer-bar" style="display: none;">
        <div class="timer-left"><span>Sisa waktu ujian</span></div>
        <span id="modalTimerValue" class="timer-value">05:00</span>
      </div>
      <div class="formula-drawer"><h4>Rumus level ini</h4><ul id="modalFormulaList" class="formula-list"></ul></div>
      <div class="question-container">
        <span id="questionCounterText" class="question-counter">Soal 1</span>
        <p id="questionPromptText" class="question-prompt"></p>
        <div id="questionAnswerContainer"></div>
      </div>
    `;
  }

  startDailyResetCountdown() {
    const update = () => {
      const now = new Date();
      const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0);
      const diff = tomorrow - now;
      const hrs = Math.floor(diff / 3600000);
      const mins = Math.floor((diff % 3600000) / 60000);
      const secs = Math.floor((diff % 60000) / 1000);
      const el = document.getElementById('dailyResetCountdownVal');
      if (el) el.textContent = `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    };
    update();
    this.dailyCountdownInterval = setInterval(update, 1000);
  }

  // --- LEADERBOARD & HISTORY ---
  async renderLeaderboardTable(period = 'daily') {
    this.currentLbPeriod = period;
    const container = document.getElementById('leaderboardTableBody');
    const badge = document.getElementById('lbModeBadge');
    if (!container) return;

    let rows = null;
    if (this.cloud && this.cloud.isAvailable()) {
      rows = await this.cloud.fetchOnlineLeaderboard(period);
    }

    const isOnline = Array.isArray(rows) && rows.length > 0;
    const tierFilter = document.getElementById('lbTierFilter')?.value || 'ALL';
    if (badge) {
      badge.textContent = isOnline
        ? `Online · ${rows.length} pemain`
        : 'Offline · Lokal';
      badge.classList.toggle('offline', !isOnline);
    }

    let list = isOnline ? rows : this.storage.getLeaderboard(period);
    // Always reflect the user's latest name, avatar, level & points immediately (then re-sort & re-rank)
    const localPts = period === 'daily'
      ? (this.storage.data.leaderboardUserPoints?.daily || 0)
      : (period === 'weekly'
          ? (this.storage.data.leaderboardUserPoints?.weekly || 0)
          : (this.storage.data.leaderboardUserPoints?.allTime || 0));
    const localLvl = this.storage.data.profile.level || 1;
    list = list.map(it => it.isUser ? {
      ...it,
      name: `${this.storage.data.profile.name} (Kamu)`,
      avatar: this.storage.data.profile.avatarIcon,
      level: Math.max(it.level || 1, localLvl),
      points: Math.max(it.points || 0, localPts)
    } : it);
    list.sort((a, b) => (b.points || 0) - (a.points || 0));
    list = list.map((it, idx) => ({ ...it, rank: idx + 1 }));
    if (tierFilter !== 'ALL') {
      list = list
        .filter((it) => (it.tier || this.storage.data.preferences?.tier || 'SD') === tierFilter)
        .map((it, idx) => ({ ...it, rank: idx + 1 }));
    }
    container.innerHTML = list.map(item => {
      const frame = this.storage.getAvatarFrameTier(item.level);
      const rankCls = item.rank <= 3 ? `rank-${item.rank}` : '';
      return `
        <tr class="leaderboard-row ${item.isUser ? 'user-row' : ''}">
          <td class="rank-col"><span class="rank-pill ${rankCls}">${item.rank}</span></td>
          <td><div style="display:flex;align-items:center;gap:0.7rem;">
            <div class="avatar-frame-container ${frame.className}" style="width:36px;height:36px;"><div class="avatar-inner-icon" style="width:26px;height:26px;font-size:0.82rem;">${this.getAvatarSymbol(item.avatar)}</div></div>
            <div><span style="font-weight:700;">${this.escapeHtml(item.name)}</span><span style="display:block;font-size:0.76rem;color:${item.isUser ? 'var(--ink-yellow)' : 'var(--text-muted)'};">${frame.name}</span></div>
          </div></td>
          <td style="font-weight:700;">Lv.${item.level}</td>
          <td style="text-align:right;font-weight:800;">${item.points.toLocaleString('id-ID')} Poin</td>
        </tr>`;
    }).join('');
  }

  renderScoreHistoryView() {
    this.renderStatsChartAndReview();
    const container = document.getElementById('historyTableBody');
    if (!container) return;
    const history = this.storage.getScoreHistory();
    if (history.length === 0) {
      container.innerHTML = `<tr><td colspan="5" style="text-align:center;padding:2.5rem 1rem;color:var(--text-muted);">Belum ada riwayat nilai.</td></tr>`;
      return;
    }
    container.innerHTML = history.map(item => {
      const d = new Date(item.date).toLocaleString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
      const cls = item.type === 'Latihan' ? 'type-latihan' : (item.type === 'Ujian' ? 'type-ujian' : 'type-kuis');
      return `<tr>
        <td style="color:var(--text-muted);font-size:0.82rem;">${d}</td>
        <td><span class="badge-history-type ${cls}">${item.type}</span></td>
        <td style="font-weight:700;">${item.levelId > 0 ? `Level ${item.levelId}` : item.type}</td>
        <td><strong style="color:${item.passed ? 'var(--ink-mint)' : 'var(--ink-danger)'};">${item.score}/100</strong></td>
        <td style="font-weight:700;">+${item.expEarned} EXP</td>
      </tr>`;
    }).join('');
  }

  // --- PROFILE ---
  renderProfileView() {
    this.updateCloudAccountUI();
    this.renderOwlOutfits();
    const prof = this.storage.data.profile;
    const frameTier = this.storage.getAvatarFrameTier(prof.level);
    const nextReq = this.storage.getExpForNextLevel(prof.level);

    document.getElementById('profileAvatarFrame').className = `avatar-frame-container avatar-frame-large ${frameTier.className}`;
    document.getElementById('profileAvatarSymbol').textContent = this.getAvatarSymbol(prof.avatarIcon);
    document.getElementById('profileNameInput').value = prof.name;
    document.getElementById('profileDailyTargetSelect').value = String(this.storage.data.dailyTarget.targetExp || 200);
    document.getElementById('profileLevelText').textContent = `Level ${prof.level} / 50`;
    document.getElementById('profileTierName').textContent = frameTier.name;
    document.getElementById('profileTierDesc').textContent = frameTier.description;

    const bar = document.getElementById('profileExpBarFill');
    const txt = document.getElementById('profileExpProgressText');
    if (prof.level >= 50) {
      bar.style.transform = 'scaleX(1)';
      txt.textContent = 'Level maksimal (50 / 50)';
    } else {
      bar.style.transform = `scaleX(${Math.min(1, prof.currentExp / nextReq)})`;
      txt.textContent = `${prof.currentExp} / ${nextReq} EXP ke Level ${prof.level + 1}`;
    }

    const tiers = [
      { tier: 1, name: "Bronze Initiate", className: "frame-tier-1", range: "Level 1–4" },
      { tier: 2, name: "Silver Apprentice", className: "frame-tier-2", range: "Level 5–9" },
      { tier: 3, name: "Golden Scholar", className: "frame-tier-3", range: "Level 10–14" },
      { tier: 4, name: "Emerald Alchemist", className: "frame-tier-4", range: "Level 15–19" },
      { tier: 5, name: "Sapphire Tactician", className: "frame-tier-5", range: "Level 20–24" },
      { tier: 6, name: "Amethyst Magister", className: "frame-tier-6", range: "Level 25–29" },
      { tier: 7, name: "Ruby Grandmaster", className: "frame-tier-7", range: "Level 30–34" },
      { tier: 8, name: "Obsidian Archon", className: "frame-tier-8", range: "Level 35–39" },
      { tier: 9, name: "Diamond Polymath", className: "frame-tier-9", range: "Level 40–44" },
      { tier: 10, name: "Celestial Sage", className: "frame-tier-10", range: "Level 45–49" },
      { tier: 11, name: "Mythic Transcendent", className: "frame-tier-mythic", range: "Level 50" }
    ];

    document.getElementById('frameTiersGallery').innerHTML = tiers.map(t => {
      const isCurrent = (t.tier === 11 && prof.level >= 50) || (prof.level >= (t.tier - 1) * 5 + 1 && prof.level <= t.tier * 5);
      return `<div class="frame-gallery-card ${isCurrent ? 'current' : ''}">
        ${isCurrent ? '<span class="frame-active-tag">Aktif</span>' : ''}
        <div class="avatar-frame-container ${t.className}" style="margin:0.35rem auto 0.5rem auto;"><div class="avatar-inner-icon" style="font-size:0.9rem;">Σ</div></div>
        <span style="display:block;font-size:0.8rem;font-weight:700;">${t.name}</span>
        <span style="font-size:0.74rem;color:var(--text-muted);">${t.range}</span>
      </div>`;
    }).join('');
  }

  async saveProfileChanges() {
    this.storage.updateProfileName(document.getElementById('profileNameInput').value);
    this.storage.updateDailyTargetExp(document.getElementById('profileDailyTargetSelect').value);
    this.renderHeader();
    this.renderDailyTracker();
    this.renderHomeView();
    this.updateCloudAccountUI();
    if (this.cloud && this.cloud.isAvailable() && this.cloud.user) {
      await this.cloud.pushFullState(this.storage.data);
    }
    this.renderLeaderboardTable(this.currentLbPeriod || 'daily');
    this.audio.playCorrect();
    this.showToast('Profil tersimpan.');
  }

  selectAvatarSymbol(symbol) {
    this.storage.updateAvatarIcon(symbol);
    this.renderProfileView();
    this.renderHeader();
    this.audio.playClick();
  }

  renderStatsChartAndReview() {
    const chartEl = document.getElementById('statsChartSvg');
    const reviewEl = document.getElementById('reviewTopicsList');
    const history = this.storage.getScoreHistory();

    if (chartEl) {
      const days = [];
      for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const key = d.toISOString().split('T')[0];
        const lbl = d.toLocaleDateString('id-ID', { weekday: 'short' });
        const dayItems = history.filter(h => (h.date || '').startsWith(key));
        const avg = dayItems.length
          ? Math.round(dayItems.reduce((s, x) => s + x.score, 0) / dayItems.length)
          : 0;
        days.push({ lbl, avg, count: dayItems.length });
      }
      const bars = days.map((d, idx) => {
        const h = Math.max(4, Math.round((d.avg / 100) * 110));
        const x = 22 + idx * 72;
        const y = 128 - h;
        const fill = d.avg >= 75 ? '#A8E0C0' : (d.avg > 0 ? '#F4D35E' : '#DCE6DE');
        return `<g>
          <rect x="${x}" y="${y}" width="40" height="${h}" rx="8" fill="${fill}"></rect>
          <text x="${x + 20}" y="${y - 6}" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor">${d.avg > 0 ? d.avg : '-'}</text>
          <text x="${x + 20}" y="146" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.75">${d.lbl}</text>
        </g>`;
      }).join('');
      chartEl.innerHTML = `<svg viewBox="0 0 540 156" width="100%" style="max-width:560px;display:block;margin:0 auto;" role="img" aria-label="Grafik rata-rata nilai 7 hari terakhir">${bars}</svg>`;
    }

    if (reviewEl) {
      const weak = Object.entries(this.storage.data.levelProgress || {})
        .filter(([, p]) => (p.practiceScore > 0 && p.practiceScore < 75) || (p.examCompleted && p.examScore < 70))
        .map(([id, p]) => ({ id: Number(id), p }));
      if (weak.length === 0) {
        reviewEl.innerHTML = `<p style="font-size:0.86rem;color:var(--text-muted);">Belum ada topik yang perlu diulang.</p>`;
      } else {
        reviewEl.innerHTML = weak.slice(0, 6).map(({ id, p }) => {
          const lv = this.curriculum.find(l => l.id === id);
          return `<div class="review-topic-row">
            <span style="font-weight:700;font-size:0.88rem;">Level ${id}: ${lv ? lv.title : ''}</span>
            <span style="display:flex;align-items:center;gap:0.5rem;">
              <strong style="color:var(--ink-danger);font-size:0.84rem;">${p.practiceScore}/100</strong>
              <button type="button" class="btn-secondary" style="min-height:34px;padding:0.25rem 0.65rem;font-size:0.78rem;" onclick="window.alphaApp.startSession(${id}, 'practice')">Ulangi</button>
            </span>
          </div>`;
        }).join('');
      }
    }
  }

  renderOwlOutfits() {
    const grid = document.getElementById('owlOutfitsGallery');
    if (!grid || !window.ALPHAMATH_OWL_OUTFITS) return;
    const totalExp = this.storage.data.profile.totalExp || 0;
    const active = this.storage.data.profile.owlOutfit || 'none';
    const activeChar = this.storage.data.profile.duelChar || 'owl';
    const charMeta = (window.ALPHAMATH_DUEL_CHARS || []).find(c => c.id === activeChar);
    const charLabel = document.getElementById('outfitActiveCharLabel');
    if (charLabel && charMeta) {
      charLabel.textContent = `Aksesoris otomatis dipakai oleh karakter aktifmu (${charMeta.name}). Terbuka dari total EXP belajar.`;
    }
    grid.innerHTML = window.ALPHAMATH_OWL_OUTFITS.map(o => {
      const unlocked = totalExp >= o.minExp;
      const isActive = active === o.id;
      return `<div class="outfit-card ${isActive ? 'active' : ''}">
        ${window.renderDuelCharSvg(activeChar, 68, o.id)}
        <strong style="font-size:0.84rem;">${o.name}</strong>
        <p>${unlocked ? 'Terbuka' : `${o.minExp} EXP`}</p>
        <button type="button" class="btn-secondary" style="min-height:34px;padding:0.2rem 0.65rem;font-size:0.78rem;" ${!unlocked ? 'disabled' : ''} onclick="window.alphaApp.selectOwlOutfit('${o.id}')">${isActive ? 'Dipakai' : (unlocked ? 'Pakai' : 'Terkunci')}</button>
      </div>`;
    }).join('');
  }

  selectOwlOutfit(outfitId) {
    this.storage.setOwlOutfit(outfitId || 'none');
    this.renderOwlOutfits();
    this.renderDuelCharPicker();
    this.audio.playClick();
  }

  downloadBackupJson() {
    const blob = new Blob([this.storage.exportJsonString()], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `alphamath-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
  }

  downloadHistoryCsv() {
    const blob = new Blob([this.storage.exportHistoryCsv()], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `alphamath-riwayat-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  }

  saveParentPin() {
    const pin = document.getElementById('parentPinInput')?.value || '';
    if (pin && pin.length !== 4) {
      this.showToast('PIN harus tepat 4 angka.', 'error');
      return;
    }
    this.storage.setParentPin(pin);
    this.showToast(pin ? 'PIN orang tua disimpan.' : 'PIN dinonaktifkan.');
  }

  confirmResetData() {
    const savedPin = this.storage.data.parentPin;
    if (savedPin) {
      const entered = prompt('Masukkan PIN 4 digit orang tua untuk mereset data lokal:');
      if (entered !== savedPin) {
        alert('PIN tidak sesuai. Reset dibatalkan.');
        return;
      }
    }
    if (confirm('Hapus semua progres, riwayat nilai, bookmark, dan catatan lokal di browser ini?')) {
      this.storage.resetAllData();
      location.reload();
    }
  }

  getAvatarSymbol(k) {
    const m = { sigma: 'Σ', pi: 'π', infinity: '∞', delta: 'Δ', theta: 'θ', lambda: 'λ', omega: 'Ω', alpha: 'α', integral: '∫' };
    return m[k] || 'Σ';
  }

  escapeHtml(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.alphaApp = new AlphaApp();
  window.alphaApp.init();
});
