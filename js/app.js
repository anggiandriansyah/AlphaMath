/**
 * ALPHAMATH MASTER APPLICATION CONTROLLER
 * Full curriculum 160 levels, Practice & Exam modes, Timers, Synthesizer audio,
 * Daily Quiz countdown reset, 50-Level Gamification, Avatar Frames, and Leaderboards.
 */

class AlphaApp {
  constructor() {
    this.curriculum = window.ALPHAMATH_CURRICULUM || [];
    this.storage = window.alphaStorage;
    this.audio = window.alphaAudio;
    this.cert = window.alphaCertificate;

    this.currentTab = 'levels';
    this.selectedTier = 'ALL';
    this.searchQuery = '';

    // Active session state (Practice / Exam / Daily Quiz)
    this.activeSession = null;
    this.timerInterval = null;
    this.timerSecondsRemaining = 0;
    this.timerTotalSeconds = 0;

    // Daily countdown interval
    this.dailyCountdownInterval = null;
  }

  init() {
    this.bindEvents();
    this.renderHeader();
    this.renderDailyTracker();
    this.renderLevelsGrid();
    this.startDailyResetCountdown();
  }

  bindEvents() {
    // Navigation Tabs
    document.querySelectorAll('.nav-tab-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const tab = e.currentTarget.dataset.tab;
        this.switchTab(tab);
        this.audio.playClick();
      });
    });

    // Tier Filter Pills
    document.querySelectorAll('.tier-pill').forEach(pill => {
      pill.addEventListener('click', (e) => {
        document.querySelectorAll('.tier-pill').forEach(p => p.classList.remove('active'));
        e.currentTarget.classList.add('active');
        this.selectedTier = e.currentTarget.dataset.tier;
        this.renderLevelsGrid();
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

    // Audio background music toggle
    const musicBtn = document.getElementById('btnMusicToggle');
    if (musicBtn) {
      musicBtn.addEventListener('click', () => {
        const isPlaying = this.audio.toggleMusic();
        musicBtn.classList.toggle('active', isPlaying);
        const label = musicBtn.querySelector('.audio-label');
        if (label) label.textContent = isPlaying ? 'Musik: Nyala' : 'Musik: Mati';
      });
    }

    // Header User Profile Chip Click
    const userChip = document.getElementById('headerUserChip');
    if (userChip) {
      userChip.addEventListener('click', () => {
        this.openProfileModal();
        this.audio.playClick();
      });
    }

    // Leaderboard Tabs (Daily / Weekly / All-Time)
    document.addEventListener('click', (e) => {
      if (e.target.matches('.lb-tab-btn')) {
        document.querySelectorAll('.lb-tab-btn').forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        const period = e.target.dataset.period;
        this.renderLeaderboardTable(period);
        this.audio.playClick();
      }
    });
  }

  switchTab(tabName) {
    this.currentTab = tabName;
    document.querySelectorAll('.nav-tab-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tab === tabName);
    });

    // Switch views
    document.querySelectorAll('.view-section').forEach(sec => {
      sec.style.display = 'none';
    });

    const target = document.getElementById(`view-${tabName}`);
    if (target) {
      target.style.display = 'block';
    }

    if (tabName === 'levels') {
      this.renderLevelsGrid();
    } else if (tabName === 'daily-quiz') {
      this.renderDailyQuizView();
    } else if (tabName === 'leaderboard') {
      this.renderLeaderboardTable('daily');
    } else if (tabName === 'history') {
      this.renderScoreHistoryView();
    } else if (tabName === 'profile') {
      this.renderProfileView();
    }
  }

  // --- RENDER HEADER & TRACKER ---
  renderHeader() {
    const prof = this.storage.data.profile;
    const frameTier = this.storage.getAvatarFrameTier(prof.level);

    const nameEl = document.getElementById('chipUserName');
    const lvlEl = document.getElementById('chipUserLevel');
    const avatarEl = document.getElementById('chipUserAvatar');
    const frameWrap = document.getElementById('chipAvatarFrame');

    if (nameEl) nameEl.textContent = prof.name;
    if (lvlEl) lvlEl.textContent = `Lv.${prof.level}`;
    if (avatarEl) avatarEl.textContent = this.getAvatarSymbol(prof.avatarIcon);
    if (frameWrap) {
      // Remove all frame classes and apply current tier
      frameWrap.className = `avatar-frame-container ${frameTier.className}`;
    }
  }

  renderDailyTracker() {
    const dt = this.storage.data.dailyTarget;
    const prof = this.storage.data.profile;

    const streakEl = document.getElementById('trackerStreakDays');
    if (streakEl) streakEl.textContent = dt.streakDays;

    const todayExpEl = document.getElementById('trackerTodayExp');
    const targetExpEl = document.getElementById('trackerTargetExp');
    const fillEl = document.getElementById('trackerProgressFill');
    const statusEl = document.getElementById('trackerStatusText');

    if (todayExpEl) todayExpEl.textContent = `${dt.todayExp} EXP`;
    if (targetExpEl) targetExpEl.textContent = `/ ${dt.targetExp} EXP`;

    const pct = Math.min(100, Math.round((dt.todayExp / dt.targetExp) * 100));
    if (fillEl) fillEl.style.width = `${pct}%`;

    if (statusEl) {
      if (dt.todayExp >= dt.targetExp) {
        statusEl.innerHTML = `<span style="color: var(--color-success); font-weight: bold;">Target Harian Tercapai!</span>`;
      } else {
        const remaining = dt.targetExp - dt.todayExp;
        statusEl.textContent = `${remaining} EXP lagi menuju target belajar hari ini.`;
      }
    }
  }

  // --- RENDER 160 LEVELS GRID ---
  renderLevelsGrid() {
    const container = document.getElementById('levelsGridContainer');
    if (!container) return;

    let filtered = this.curriculum;

    // Filter tier
    if (this.selectedTier !== 'ALL') {
      filtered = filtered.filter(l => l.tier === this.selectedTier);
    }

    // Filter search
    if (this.searchQuery) {
      filtered = filtered.filter(l =>
        l.title.toLowerCase().includes(this.searchQuery) ||
        l.grade.toLowerCase().includes(this.searchQuery) ||
        `level ${l.id}`.includes(this.searchQuery)
      );
    }

    if (filtered.length === 0) {
      container.innerHTML = `
        <div style="grid-column: 1/-1; text-align: center; padding: 3rem 1rem; color: var(--text-muted);">
          <p style="font-size: 1.1rem; margin-bottom: 0.5rem;">Tidak ada level yang cocok dengan pencarian "${this.searchQuery}".</p>
          <p style="font-size: 0.85rem;">Coba cari jenjang SD, SMP, SMA, Kuliah, atau nomor level 1 - 160.</p>
        </div>
      `;
      return;
    }

    let html = '';
    filtered.forEach(level => {
      const state = this.storage.getLevelState(level.id);
      const isLocked = !state.unlocked;
      const isPracticePassed = state.practiceScore >= level.requiredPracticeScore;
      const isExamTaken = state.examCompleted;

      const badgeClass = `badge-${level.tier.toLowerCase()}`;

      html += `
        <div class="level-card ${isLocked ? 'locked' : ''}" data-level-id="${level.id}">
          <div class="level-card-header">
            <span class="level-badge ${badgeClass}">${level.tier} • Lv.${level.id}</span>
            <div class="level-status-icon">
              ${isLocked ? `
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color: var(--text-faint);">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                  <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                </svg>
              ` : (isExamTaken ? `
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="color: var(--color-success);">
                  <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
              ` : `
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color: var(--accent-gold);">
                  <circle cx="12" cy="12" r="10"></circle>
                  <polygon points="10 8 16 12 10 16 10 8"></polygon>
                </svg>
              `)}
            </div>
          </div>

          <h3 class="level-title">${level.title}</h3>
          <p class="level-grade">${level.grade}</p>

          <div class="level-scores-bar">
            <div class="score-chip">
              <span class="score-chip-label">Latihan</span>
              <span class="score-chip-val ${isPracticePassed ? 'passed' : ''}">
                ${state.practiceScore > 0 ? `${state.practiceScore}/100` : '-'}
              </span>
            </div>
            <div class="score-chip">
              <span class="score-chip-label">Ujian (1x)</span>
              <span class="score-chip-val ${state.examScore !== null && state.examScore >= 70 ? 'passed' : ''}">
                ${state.examScore !== null ? `${state.examScore}/100` : '-'}
              </span>
            </div>
          </div>

          <div class="level-card-actions">
            <button class="btn-level-act btn-level-practice" onclick="window.alphaApp.startSession(${level.id}, 'practice')" ${isLocked ? 'disabled' : ''}>
              Latihan
            </button>
            <button class="btn-level-act btn-level-exam" onclick="window.alphaApp.startSession(${level.id}, 'exam')" 
              ${isLocked || !isPracticePassed || isExamTaken ? 'disabled' : ''}
              title="${isExamTaken ? 'Ujian sudah diselesaikan' : (!isPracticePassed ? `Harus mencapai nilai latihan min. ${level.requiredPracticeScore}` : 'Mulai Ujian Level')}">
              ${isExamTaken ? 'Tuntas' : 'Ujian'}
            </button>
          </div>
        </div>
      `;
    });

    container.innerHTML = html;
  }

  // --- START PRACTICE OR EXAM SESSION ---
  startSession(levelId, mode) {
    const level = this.curriculum.find(l => l.id === parseInt(levelId, 10));
    if (!level) return;

    const state = this.storage.getLevelState(level.id);
    if (!state.unlocked) {
      alert("Level ini masih terkunci! Selesaikan ujian level sebelumnya terlebih dahulu.");
      return;
    }

    if (mode === 'exam') {
      if (state.practiceScore < level.requiredPracticeScore) {
        alert(`Untuk mengikuti ujian, Anda harus mencapai nilai latihan minimal ${level.requiredPracticeScore}! Nilai latihan Anda saat ini: ${state.practiceScore}.`);
        return;
      }
      if (state.examCompleted) {
        alert("Ujian level ini sudah pernah dikerjakan dan hanya bisa diambil 1 kali.");
        return;
      }
    }

    // Auto start study background music if not playing
    if (!this.audio.isMusicPlaying) {
      this.audio.startMusic();
      const musicBtn = document.getElementById('btnMusicToggle');
      if (musicBtn) {
        musicBtn.classList.add('active');
        const label = musicBtn.querySelector('.audio-label');
        if (label) label.textContent = 'Musik: Nyala';
      }
    }

    const questions = mode === 'practice' ? level.practiceQuestions : level.examQuestions;

    this.activeSession = {
      levelId: level.id,
      levelTitle: level.title,
      tier: level.tier,
      grade: level.grade,
      mode: mode, // 'practice' or 'exam'
      questions: questions,
      currentIndex: 0,
      userAnswers: new Array(questions.length).fill(null),
      startTime: Date.now(),
      durationSeconds: level.examDurationSeconds,
      formula: level.formula
    };

    this.openSessionModal();
  }

  // --- MODAL RENDERING ---
  openSessionModal() {
    const modal = document.getElementById('sessionModal');
    if (!modal) return;

    const sess = this.activeSession;
    const isExam = sess.mode === 'exam';

    document.getElementById('modalLevelBadge').textContent = `${sess.tier} • Level ${sess.levelId}`;
    document.getElementById('modalSessionMode').textContent = isExam ? 'UJIAN LEVEL (TIMER AKTIF)' : 'LATIHAN BEBAS (TANPA TIMER)';
    document.getElementById('modalLevelTitle').textContent = sess.levelTitle;

    // Timer bar display
    const timerBar = document.getElementById('modalExamTimerBar');
    if (timerBar) {
      timerBar.style.display = isExam ? 'flex' : 'none';
    }

    if (isExam) {
      this.timerSecondsRemaining = sess.durationSeconds;
      this.timerTotalSeconds = sess.durationSeconds;
      this.updateTimerDisplay();
      this.startExamTimer();
    } else {
      this.stopExamTimer();
    }

    // Render Formula list in drawer
    const formulaContainer = document.getElementById('modalFormulaList');
    if (formulaContainer) {
      formulaContainer.innerHTML = sess.formula.map(f => `<li>${f}</li>`).join('');
    }

    // Render Question
    this.renderCurrentQuestion();

    modal.style.display = 'flex';
  }

  startExamTimer() {
    this.stopExamTimer();
    this.timerInterval = setInterval(() => {
      this.timerSecondsRemaining--;

      // Sound effect ticker
      if (this.timerSecondsRemaining <= 15 && this.timerSecondsRemaining > 0) {
        this.audio.playTimerTick(true); // Urgent fast tick
      } else if (this.timerSecondsRemaining % 5 === 0 && this.timerSecondsRemaining > 0) {
        this.audio.playTimerTick(false); // Gentle rhythm tick
      }

      this.updateTimerDisplay();

      if (this.timerSecondsRemaining <= 0) {
        this.stopExamTimer();
        alert("Waktu ujian telah habis! Sistem akan mengumpulkan jawaban Anda secara otomatis.");
        this.submitSession();
      }
    }, 1000);
  }

  stopExamTimer() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
  }

  updateTimerDisplay() {
    const timerVal = document.getElementById('modalTimerValue');
    if (!timerVal) return;

    const mins = Math.floor(this.timerSecondsRemaining / 60);
    const secs = this.timerSecondsRemaining % 60;
    const formatted = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    timerVal.textContent = formatted;

    if (this.timerSecondsRemaining <= 20) {
      timerVal.classList.add('urgent');
    } else {
      timerVal.classList.remove('urgent');
    }
  }

  renderCurrentQuestion() {
    const sess = this.activeSession;
    if (!sess) return;

    const q = sess.questions[sess.currentIndex];
    const total = sess.questions.length;
    const current = sess.currentIndex + 1;

    document.getElementById('questionCounterText').textContent = `Soal ${current} dari ${total}`;
    document.getElementById('questionPromptText').textContent = q.question;

    const container = document.getElementById('questionAnswerContainer');
    if (!container) return;

    const savedAnswer = sess.userAnswers[sess.currentIndex];

    if (q.type === 'mcq') {
      let optionsHtml = '<div class="mcq-options-grid">';
      const letters = ['A', 'B', 'C', 'D'];
      q.options.forEach((opt, idx) => {
        const isSelected = savedAnswer === idx;
        optionsHtml += `
          <button type="button" class="mcq-option-btn ${isSelected ? 'selected' : ''}" onclick="window.alphaApp.selectMcqOption(${idx})">
            <span class="option-letter">${letters[idx]}</span>
            <span class="option-text">${opt}</span>
          </button>
        `;
      });
      optionsHtml += '</div>';
      container.innerHTML = optionsHtml;
    } else {
      // Essay / Input form
      container.innerHTML = `
        <div class="essay-input-wrap">
          <label class="essay-label">Ketikkan jawaban matematika akhir Anda di bawah ini:</label>
          <input type="text" id="essayAnswerInput" class="essay-input" 
            placeholder="Contoh: 42 atau 1/2 atau x=5" 
            value="${savedAnswer !== null ? savedAnswer : ''}" 
            oninput="window.alphaApp.updateEssayInput(this.value)" />
          <p class="essay-hint">AlphaMath memvalidasi angka bulat, desimal, maupun format variabel fleksibel.</p>
        </div>
      `;
    }

    // Update prev/next buttons
    const prevBtn = document.getElementById('btnPrevQuestion');
    const nextBtn = document.getElementById('btnNextQuestion');
    const submitBtn = document.getElementById('btnSubmitSession');

    if (prevBtn) prevBtn.disabled = sess.currentIndex === 0;
    if (nextBtn) nextBtn.style.display = sess.currentIndex === total - 1 ? 'none' : 'inline-flex';
    if (submitBtn) submitBtn.style.display = sess.currentIndex === total - 1 ? 'inline-flex' : 'none';
  }

  selectMcqOption(idx) {
    if (!this.activeSession) return;
    this.activeSession.userAnswers[this.activeSession.currentIndex] = idx;
    this.audio.playClick();
    this.renderCurrentQuestion();
  }

  updateEssayInput(val) {
    if (!this.activeSession) return;
    this.activeSession.userAnswers[this.activeSession.currentIndex] = val.trim();
  }

  navigateQuestion(direction) {
    if (!this.activeSession) return;
    const newIdx = this.activeSession.currentIndex + direction;
    if (newIdx >= 0 && newIdx < this.activeSession.questions.length) {
      this.activeSession.currentIndex = newIdx;
      this.audio.playClick();
      this.renderCurrentQuestion();
    }
  }

  // --- SUBMIT SESSION & SCORE CALCULATION (0 - 100) ---
  submitSession() {
    if (!this.activeSession) return;
    this.stopExamTimer();

    // Auto-save current essay input if user is on essay question
    const essayEl = document.getElementById('essayAnswerInput');
    if (essayEl && this.activeSession.questions[this.activeSession.currentIndex].type === 'essay') {
      this.activeSession.userAnswers[this.activeSession.currentIndex] = essayEl.value.trim();
    }

    const sess = this.activeSession;
    let correctCount = 0;
    const total = sess.questions.length;

    sess.questions.forEach((q, idx) => {
      const uAns = sess.userAnswers[idx];
      if (q.type === 'mcq') {
        if (uAns === q.answer) correctCount++;
      } else {
        // Essay check: flexible trim and accepted answers match
        const cleaned = (uAns || '').toString().toLowerCase().trim().replace(/\s+/g, '');
        const targetCleaned = (q.answer || '').toString().toLowerCase().trim().replace(/\s+/g, '');
        let matches = cleaned === targetCleaned;

        if (!matches && q.acceptedAnswers) {
          matches = q.acceptedAnswers.some(acc => {
            const accClean = acc.toString().toLowerCase().trim().replace(/\s+/g, '');
            return accClean === cleaned;
          });
        }
        if (matches) correctCount++;
      }
    });

    const score = Math.round((correctCount / total) * 100);
    const durationSeconds = Math.round((Date.now() - sess.startTime) / 1000);

    // EXP reward formula: base EXP + score bonus
    let expEarned = 0;
    if (sess.mode === 'practice') {
      expEarned = Math.round(25 + (score / 100) * 35);
    } else {
      expEarned = Math.round(60 + (score / 100) * 90);
    }

    let storageResult = null;
    if (sess.mode === 'practice') {
      storageResult = this.storage.recordPracticeResult(sess.levelId, score, expEarned, durationSeconds);
    } else if (sess.mode === 'exam') {
      storageResult = this.storage.recordExamResult(sess.levelId, score, expEarned, durationSeconds);
    } else if (sess.mode === 'daily-quiz') {
      storageResult = this.storage.recordDailyQuizResult(score, expEarned, durationSeconds);
    }

    // Play victory or sound feedback
    if (score >= 70) {
      if (storageResult && storageResult.expResult && storageResult.expResult.leveledUp) {
        this.audio.playLevelUp();
      } else {
        this.audio.playCorrect();
      }
    } else {
      this.audio.playIncorrect();
    }

    this.renderHeader();
    this.renderDailyTracker();
    this.renderLevelsGrid();

    // Show Result View in Modal
    this.showSessionResultView(score, correctCount, total, expEarned, durationSeconds, storageResult);
  }

  showSessionResultView(score, correctCount, total, expEarned, durationSeconds, storageResult) {
    const sess = this.activeSession;
    const isExam = sess.mode === 'exam';
    const isPassed = score >= (isExam ? 70 : 75);

    const mins = Math.floor(durationSeconds / 60);
    const secs = durationSeconds % 60;
    const timeFormatted = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

    let certDataUrl = null;
    if (isExam && isPassed) {
      const prof = this.storage.data.profile;
      const frameTier = this.storage.getAvatarFrameTier(prof.level);
      certDataUrl = this.cert.generateCertificateDataUrl({
        userName: prof.name,
        userLevel: prof.level,
        frameTierName: frameTier.name,
        levelId: sess.levelId,
        levelTitle: sess.levelTitle,
        tier: sess.tier,
        score: score,
        correctCount: correctCount,
        totalQuestions: total,
        timeSpent: timeFormatted
      });
    }

    const modalBody = document.getElementById('modalSessionBody');
    if (!modalBody) return;

    modalBody.innerHTML = `
      <div class="result-screen">
        <div class="result-score-gauge ${isPassed ? 'passed' : 'failed'}">
          <span class="gauge-val">${score}</span>
          <span class="gauge-label">SKOR / 100</span>
        </div>

        <h2 class="result-title">${isPassed ? 'Luar Biasa! Pencapaian Terpenuhi' : 'Tetap Semangat! Belajar Lagi'}</h2>
        <p class="result-subtitle">
          ${sess.mode === 'practice' 
            ? 'Latihan ini dapat Anda ulangi kapan saja untuk mengasah pemahaman rumus.' 
            : (isPassed ? 'Ujian Level berhasil diselesaikan! Level selanjutnya telah terbuka.' : 'Nilai ujian belum mencapai batas kelulusan 70.')}
        </p>

        <div class="result-stats-row">
          <div class="stat-item-box">
            <span class="stat-val">${correctCount} / ${total}</span>
            <span class="stat-lbl">Jawaban Benar</span>
          </div>
          <div class="stat-item-box">
            <span class="stat-val">+${expEarned} EXP</span>
            <span class="stat-lbl">Perolehan EXP</span>
          </div>
          <div class="stat-item-box">
            <span class="stat-val">${timeFormatted}</span>
            <span class="stat-lbl">Waktu Tempuh</span>
          </div>
        </div>

        ${storageResult && storageResult.expResult && storageResult.expResult.leveledUp ? `
          <div style="background-color: rgba(245, 158, 11, 0.15); border: 1px solid var(--accent-gold); border-radius: var(--radius-md); padding: 1rem; margin-bottom: 1.5rem;">
            <h3 style="color: var(--accent-gold); font-size: 1.1rem; margin-bottom: 0.3rem;">🎉 LEVEL UP! NAIK KE LEVEL ${storageResult.expResult.newLevel}!</h3>
            <p style="font-size: 0.85rem; color: var(--text-secondary);">Bingkai foto profil Anda kini telah berevolusi menjadi: <strong>${storageResult.expResult.avatarFrame.name}</strong></p>
          </div>
        ` : ''}

        ${certDataUrl ? `
          <div class="cert-preview-wrap">
            <h4 style="font-size: 0.95rem; margin-bottom: 0.75rem; color: var(--accent-gold);">📜 Sertifikat Kelulusan Ujian Resmi AlphaMath</h4>
            <img src="${certDataUrl}" alt="Sertifikat Hasil Ujian" class="cert-preview-img" />
            <div class="cert-share-actions">
              <button class="btn-primary" onclick="window.alphaApp.downloadExamCert('${certDataUrl}', ${sess.levelId})">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
                Unduh Gambar PNG
              </button>
              <button class="btn-secondary" onclick="window.alphaApp.shareExamCert('${certDataUrl}', ${sess.levelId}, ${score})">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="18" cy="5" r="3"></circle><circle cx="6" cy="12" r="3"></circle><circle cx="18" cy="19" r="3"></circle><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line></svg>
                Bagikan Gambar
              </button>
            </div>
          </div>
        ` : ''}

        <div style="margin-top: 1.5rem; text-align: left;">
          <h4 style="font-size: 0.9rem; text-transform: uppercase; color: var(--text-muted); margin-bottom: 0.75rem;">Pembahasan & Kunci Jawaban:</h4>
          <div style="display: flex; flex-direction: column; gap: 0.75rem;">
            ${sess.questions.map((q, idx) => {
              const uAns = sess.userAnswers[idx];
              const isCor = q.type === 'mcq' ? uAns === q.answer : (
                (uAns || '').toString().toLowerCase().trim().replace(/\s+/g, '') === (q.answer || '').toString().toLowerCase().trim().replace(/\s+/g, '')
              );
              return `
                <div style="background-color: var(--bg-card); border-left: 3px solid ${isCor ? 'var(--color-success)' : 'var(--color-danger)'}; border-radius: var(--radius-sm); padding: 0.75rem 1rem;">
                  <p style="font-size: 0.9rem; font-weight: 600; margin-bottom: 0.3rem;">${idx + 1}. ${q.question}</p>
                  <p style="font-size: 0.8rem; color: ${isCor ? 'var(--color-success)' : 'var(--color-danger)'};">
                    Jawaban Anda: ${q.type === 'mcq' && uAns !== null ? `${['A','B','C','D'][uAns]}. ${q.options[uAns]}` : (uAns || 'Kosong')} (${isCor ? 'Benar' : 'Salah'})
                  </p>
                  <p style="font-size: 0.8rem; color: var(--text-muted); margin-top: 0.2rem;">Kunci & Solusi: ${q.explanation}</p>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <div style="margin-top: 2rem;">
          <button class="btn-primary" style="margin: 0 auto;" onclick="window.alphaApp.closeSessionModal()">
            Tutup & Kembali ke Daftar Level
          </button>
        </div>
      </div>
    `;

    // Hide footer during result view
    const modalFooter = document.getElementById('modalSessionFooter');
    if (modalFooter) modalFooter.style.display = 'none';
  }

  downloadExamCert(dataUrl, levelId) {
    this.cert.downloadImage(dataUrl, `alphamath-level-${levelId}-sertifikat.png`);
    this.audio.playClick();
  }

  shareExamCert(dataUrl, levelId, score) {
    this.cert.shareImage(dataUrl, `Nilai Ujian AlphaMath Level ${levelId}`, `Saya lulus Ujian Matematika Level ${levelId} dengan skor ${score}/100 di AlphaMath!`);
    this.audio.playClick();
  }

  closeSessionModal() {
    this.stopExamTimer();
    this.activeSession = null;
    const modal = document.getElementById('sessionModal');
    if (modal) modal.style.display = 'none';

    // Restore modal body and footer template
    this.resetModalTemplate();
  }

  resetModalTemplate() {
    const modalBody = document.getElementById('modalSessionBody');
    const modalFooter = document.getElementById('modalSessionFooter');
    if (modalFooter) modalFooter.style.display = 'flex';

    if (modalBody) {
      modalBody.innerHTML = `
        <div id="modalExamTimerBar" class="exam-timer-bar" style="display: none;">
          <div class="timer-left">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
            <span>Sisa Waktu Ujian:</span>
          </div>
          <span id="modalTimerValue" class="timer-value">05:00</span>
        </div>

        <div class="formula-drawer">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.3rem;">
            <h4>📐 Rumus & Konsep Level Ini:</h4>
          </div>
          <ul id="modalFormulaList" class="formula-list"></ul>
        </div>

        <div class="question-container">
          <span id="questionCounterText" style="font-size: 0.8rem; color: var(--accent-gold); font-weight: 700; text-transform: uppercase; display: block; margin-bottom: 0.4rem;">Soal 1 dari 5</span>
          <p id="questionPromptText" class="question-prompt">Pertanyaan sedang dimuat...</p>
          <div id="questionAnswerContainer"></div>
        </div>
      `;
    }
  }

  // --- DAILY QUIZ CONTROLLER ---
  startDailyResetCountdown() {
    const updateCountdown = () => {
      const now = new Date();
      const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0);
      const diff = tomorrow - now;

      const hrs = Math.floor(diff / (1000 * 60 * 60));
      const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const secs = Math.floor((diff % (1000 * 60)) / 1000);

      const str = `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
      const el = document.getElementById('dailyResetCountdownVal');
      if (el) el.textContent = str;
    };

    updateCountdown();
    this.dailyCountdownInterval = setInterval(updateCountdown, 1000);
  }

  renderDailyQuizView() {
    const container = document.getElementById('dailyQuizContent');
    if (!container) return;

    const dq = this.storage.data.dailyQuiz;
    const today = new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

    if (dq.completed) {
      container.innerHTML = `
        <div style="text-align: center; padding: 3rem 1.5rem; background-color: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: var(--radius-md);">
          <div style="width: 72px; height: 72px; border-radius: 50%; background-color: rgba(16, 185, 129, 0.15); border: 2px solid var(--color-success); display: flex; align-items: center; justify-content: center; margin: 0 auto 1.25rem auto;">
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" style="color: var(--color-success);"><polyline points="20 6 9 17 4 12"></polyline></svg>
          </div>
          <h2 style="font-size: 1.4rem; margin-bottom: 0.5rem;">Kuis Harian Hari Ini Sudah Selesai!</h2>
          <p style="font-size: 0.95rem; color: var(--text-muted); margin-bottom: 1.5rem;">Tanggal: ${today}</p>
          <div style="display: inline-block; background-color: var(--bg-surface); border: 1px solid var(--border-medium); border-radius: var(--radius-md); padding: 1rem 2rem; margin-bottom: 1.5rem;">
            <span style="display: block; font-size: 0.75rem; color: var(--text-muted); text-transform: uppercase;">Skor Kuis Anda</span>
            <span style="font-size: 2.25rem; font-weight: 800; color: var(--accent-gold);">${dq.score} / 100</span>
            <span style="display: block; font-size: 0.85rem; color: var(--color-success);">+${dq.expEarned} EXP diperoleh</span>
          </div>
          <p style="font-size: 0.85rem; color: var(--text-faint);">Kuis baru akan di-reset otomatis pada tengah malam.</p>
        </div>
      `;
    } else {
      container.innerHTML = `
        <div style="background-color: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: var(--radius-md); padding: 2rem;">
          <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 1rem; margin-bottom: 1.5rem; border-bottom: 1px solid var(--border-subtle); padding-bottom: 1rem;">
            <div>
              <span style="font-size: 0.75rem; font-weight: 700; color: var(--accent-gold); text-transform: uppercase; letter-spacing: 1px;">KUIS HARIAN KHUSUS</span>
              <h2 style="font-size: 1.35rem; margin-top: 0.2rem;">Tantangan Matematika Harian (${today})</h2>
            </div>
            <div style="background-color: rgba(245, 158, 11, 0.1); border: 1px solid var(--accent-gold); padding: 0.5rem 1rem; border-radius: var(--radius-sm); text-align: center;">
              <span style="font-size: 0.7rem; color: var(--text-muted); display: block;">BONUS EXP</span>
              <strong style="color: var(--accent-gold); font-size: 1.1rem;">Hingga 150 EXP</strong>
            </div>
          </div>
          <p style="color: var(--text-secondary); font-size: 0.95rem; margin-bottom: 1.5rem; line-height: 1.6;">
            Kuis harian menguji kombinasi konsep matematika dari berbagai jenjang. Selesaikan kuis ini untuk meningkatkan streak belajar dan mendongkrak peringkat Anda di Papan Peringkat Harian!
          </p>
          <button class="btn-primary" style="padding: 0.8rem 1.8rem; font-size: 1rem;" onclick="window.alphaApp.startDailyQuizSession()">
            Mulai Kuis Harian Sekarang
          </button>
        </div>
      `;
    }
  }

  startDailyQuizSession() {
    const questions = [
      { type: "mcq", question: "Berapakah hasil dari 125 + 375 ÷ 25?", options: ["20", "140", "150", "200"], answer: 1, explanation: "375 ÷ 25 = 15; 125 + 15 = 140" },
      { type: "essay", question: "Hitunglah nilai x jika 3x - 12 = 24:", answer: "12", acceptedAnswers: ["12", "x=12"], explanation: "3x = 36 → x = 12" },
      { type: "mcq", question: "Sebuah segitiga siku-siku memiliki sisi 5 cm dan 12 cm. Berapakah sisi miringnya?", options: ["13 cm", "15 cm", "17 cm", "20 cm"], answer: 0, explanation: "c = √(5² + 12²) = √(25 + 144) = √169 = 13 cm" },
      { type: "essay", question: "Berapakah nilai dari 2³ × 5² =", answer: "200", acceptedAnswers: ["200"], explanation: "8 × 25 = 200" },
      { type: "mcq", question: "Berapakah turunan pertama f'(x) dari f(x) = 4x² + 7x di x = 2?", options: ["15", "23", "25", "30"], answer: 1, explanation: "f'(x) = 8x + 7. Untuk x = 2: 8(2) + 7 = 16 + 7 = 23" }
    ];

    this.activeSession = {
      levelId: 0,
      levelTitle: "Kuis Matematika Harian",
      tier: "Harian",
      grade: "Tantangan Harian",
      mode: "daily-quiz",
      questions: questions,
      currentIndex: 0,
      userAnswers: new Array(questions.length).fill(null),
      startTime: Date.now(),
      durationSeconds: 300,
      formula: ["Operasi hitung campuran", "Teorema Pythagoras", "Turunan dasar kalkulus"]
    };

    this.openSessionModal();
  }

  // --- LEADERBOARD CONTROLLER ---
  renderLeaderboardTable(period = 'daily') {
    const container = document.getElementById('leaderboardTableBody');
    if (!container) return;

    const list = this.storage.getLeaderboard(period);
    let html = '';

    list.forEach(item => {
      const frameTier = this.storage.getAvatarFrameTier(item.level);
      const isTop3 = item.rank <= 3;
      const rankClass = isTop3 ? `rank-${item.rank}` : '';

      html += `
        <tr class="leaderboard-row ${item.isUser ? 'user-row' : ''}">
          <td class="rank-col ${rankClass}">
            ${item.rank === 1 ? '🥇 1' : (item.rank === 2 ? '🥈 2' : (item.rank === 3 ? '🥉 3' : item.rank))}
          </td>
          <td>
            <div style="display: flex; align-items: center; gap: 0.75rem;">
              <div class="avatar-frame-container ${frameTier.className}" style="width: 34px; height: 34px;">
                <div class="avatar-inner-icon" style="width: 26px; height: 26px; font-size: 0.8rem;">
                  ${this.getAvatarSymbol(item.avatar)}
                </div>
              </div>
              <div>
                <span style="font-weight: 600; color: ${item.isUser ? 'var(--accent-gold)' : 'var(--text-main)'};">
                  ${item.name}
                </span>
                <span style="display: block; font-size: 0.7rem; color: var(--text-muted);">${frameTier.name}</span>
              </div>
            </div>
          </td>
          <td style="color: var(--accent-cyan); font-weight: 700;">Lv.${item.level}</td>
          <td style="text-align: right; font-weight: 800; font-family: var(--font-mono); color: var(--text-main);">
            ${item.points.toLocaleString('id-ID')} Poin
          </td>
        </tr>
      `;
    });

    container.innerHTML = html;
  }

  // --- SCORE HISTORY CONTROLLER ---
  renderScoreHistoryView() {
    const container = document.getElementById('historyTableBody');
    if (!container) return;

    const history = this.storage.getScoreHistory();

    if (history.length === 0) {
      container.innerHTML = `
        <tr>
          <td colspan="5" style="text-align: center; padding: 3rem 1rem; color: var(--text-muted);">
            Belum ada riwayat pengerjaan latihan atau ujian. Selesaikan level pertama untuk mencatat nilai!
          </td>
        </tr>
      `;
      return;
    }

    let html = '';
    history.forEach(item => {
      const dateStr = new Date(item.date).toLocaleString('id-ID', {
        day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
      });

      const typeBadgeClass = item.type === 'Latihan' ? 'type-latihan' : (item.type === 'Ujian' ? 'type-ujian' : 'type-kuis');
      const lvlTitle = item.levelId > 0 ? `Level ${item.levelId}` : 'Kuis Harian';

      html += `
        <tr>
          <td style="color: var(--text-muted); font-size: 0.8rem;">${dateStr}</td>
          <td><span class="badge-history-type ${typeBadgeClass}">${item.type}</span></td>
          <td style="font-weight: 600;">${lvlTitle}</td>
          <td>
            <span style="font-weight: 800; font-family: var(--font-mono); color: ${item.passed ? 'var(--color-success)' : 'var(--color-danger)'};">
              ${item.score}/100
            </span>
          </td>
          <td style="color: var(--accent-cyan); font-weight: 600;">+${item.expEarned} EXP</td>
        </tr>
      `;
    });

    container.innerHTML = html;
  }

  // --- PROFILE & AVATAR FRAMES MODAL/VIEW ---
  openProfileModal() {
    this.switchTab('profile');
  }

  renderProfileView() {
    const prof = this.storage.data.profile;
    const frameTier = this.storage.getAvatarFrameTier(prof.level);
    const nextReq = this.storage.getExpForNextLevel(prof.level);

    const frameEl = document.getElementById('profileAvatarFrame');
    const symbolEl = document.getElementById('profileAvatarSymbol');
    const nameInput = document.getElementById('profileNameInput');
    const lvlText = document.getElementById('profileLevelText');
    const tierNameEl = document.getElementById('profileTierName');
    const tierDescEl = document.getElementById('profileTierDesc');
    const expBarEl = document.getElementById('profileExpBarFill');
    const expProgressText = document.getElementById('profileExpProgressText');

    if (frameEl) frameEl.className = `avatar-frame-container avatar-frame-large ${frameTier.className}`;
    if (symbolEl) symbolEl.textContent = this.getAvatarSymbol(prof.avatarIcon);
    if (nameInput) nameInput.value = prof.name;
    if (lvlText) lvlText.textContent = `Level ${prof.level} / 50`;
    if (tierNameEl) tierNameEl.textContent = frameTier.name;
    if (tierDescEl) tierDescEl.textContent = frameTier.description;

    if (prof.level >= 50) {
      if (expBarEl) expBarEl.style.width = '100%';
      if (expProgressText) expProgressText.textContent = 'MAX LEVEL (Puncak Level 50)';
    } else {
      const pct = Math.min(100, Math.round((prof.currentExp / nextReq) * 100));
      if (expBarEl) expBarEl.style.width = `${pct}%`;
      if (expProgressText) expProgressText.textContent = `${prof.currentExp} / ${nextReq} EXP menuju Level ${prof.level + 1}`;
    }

    // Render Avatar Frame Gallery (All 11 tiers)
    this.renderAvatarFrameGallery(prof.level);
  }

  renderAvatarFrameGallery(userLevel) {
    const container = document.getElementById('frameTiersGallery');
    if (!container) return;

    const tiers = [
      { tier: 1, name: "Bronze Initiate", className: "frame-tier-1", range: "Level 1 - 4" },
      { tier: 2, name: "Silver Apprentice", className: "frame-tier-2", range: "Level 5 - 9" },
      { tier: 3, name: "Golden Scholar", className: "frame-tier-3", range: "Level 10 - 14" },
      { tier: 4, name: "Emerald Alchemist", className: "frame-tier-4", range: "Level 15 - 19" },
      { tier: 5, name: "Sapphire Tactician", className: "frame-tier-5", range: "Level 20 - 24" },
      { tier: 6, name: "Amethyst Magister", className: "frame-tier-6", range: "Level 25 - 29" },
      { tier: 7, name: "Ruby Grandmaster", className: "frame-tier-7", range: "Level 30 - 34" },
      { tier: 8, name: "Obsidian Archon", className: "frame-tier-8", range: "Level 35 - 39" },
      { tier: 9, name: "Diamond Polymath", className: "frame-tier-9", range: "Level 40 - 44" },
      { tier: 10, name: "Celestial Sage", className: "frame-tier-10", range: "Level 45 - 49" },
      { tier: 11, name: "Mythic Transcendent", className: "frame-tier-mythic", range: "Level 50 (MAX)" }
    ];

    let html = '';
    tiers.forEach(t => {
      const isCurrent = (t.tier === 11 && userLevel >= 50) || (userLevel >= (t.tier - 1) * 5 + 1 && userLevel <= t.tier * 5);
      const isUnlocked = (t.tier === 11 && userLevel >= 50) || (userLevel >= (t.tier - 1) * 5 + 1);

      html += `
        <div style="background-color: var(--bg-card); border: 1px solid ${isCurrent ? 'var(--accent-gold)' : 'var(--border-subtle)'}; border-radius: var(--radius-sm); padding: 0.75rem; text-align: center; position: relative;">
          ${isCurrent ? '<span style="position: absolute; top: 4px; right: 6px; font-size: 0.65rem; color: var(--accent-gold); font-weight: 800;">AKTIF</span>' : ''}
          <div class="avatar-frame-container ${t.className}" style="margin: 0.5rem auto;">
            <div class="avatar-inner-icon" style="font-size: 0.9rem;">Σ</div>
          </div>
          <span style="display: block; font-size: 0.75rem; font-weight: 700; color: ${isUnlocked ? 'var(--text-main)' : 'var(--text-faint)'};">${t.name}</span>
          <span style="font-size: 0.65rem; color: var(--text-muted);">${t.range}</span>
        </div>
      `;
    });

    container.innerHTML = html;
  }

  saveProfileChanges() {
    const nameInput = document.getElementById('profileNameInput');
    const targetSelect = document.getElementById('profileDailyTargetSelect');

    if (nameInput && nameInput.value.trim()) {
      this.storage.updateProfileName(nameInput.value.trim());
    }
    if (targetSelect) {
      this.storage.updateDailyTargetExp(targetSelect.value);
    }

    this.renderHeader();
    this.renderDailyTracker();
    this.audio.playCorrect();
    alert("Profil dan pengaturan berhasil disimpan!");
  }

  selectAvatarSymbol(symbol) {
    this.storage.updateAvatarIcon(symbol);
    this.renderProfileView();
    this.renderHeader();
    this.audio.playClick();
  }

  getAvatarSymbol(iconKey) {
    const map = {
      'sigma': 'Σ',
      'pi': 'π',
      'infinity': '∞',
      'delta': 'Δ',
      'theta': 'θ',
      'lambda': 'λ',
      'omega': 'Ω',
      'alpha': 'α',
      'integral': '∫'
    };
    return map[iconKey] || 'Σ';
  }
}

// Instantiate and initialize on DOM ready
document.addEventListener('DOMContentLoaded', () => {
  window.alphaApp = new AlphaApp();
  window.alphaApp.init();
});
