/**
 * ALPHAMATH STATE & PROGRESSION MANAGER
 * Handles localStorage persistence, Onboarding, 50-Level User RPG System,
 * Avatar Frames, Daily EXP Target & Streak, Bookmarks, Study Planner,
 * Achievements, Accessibility preferences, Leaderboards, and Score History.
 */

class AlphaStorage {
  constructor() {
    this.STORAGE_KEY = 'ALPHAMATH_USER_DATA_V1';
    this.data = this.loadData();
  }

  getDefaultData() {
    return {
      onboardingCompleted: false,
      preferences: {
        tier: 'SD',
        fontSize: 'normal', // 'normal' | 'large'
        theme: localStorage.getItem('ALPHAMATH_THEME') || 'light'
      },
      profile: {
        name: 'Matematikawan Alpha',
        level: 1,
        currentExp: 0,
        totalExp: 0,
        coins: 60,
        streakFreezes: 0,
        ownedChars: ['owl', 'cat', 'fox', 'frog'],
        avatarIcon: 'sigma',
        owlOutfit: 'none',
        duelChar: 'owl',
        joinedDate: new Date().toISOString()
      },
      parentPin: '',
      dailyTarget: {
        targetExp: 200,
        todayExp: 0,
        lastActiveDate: new Date().toISOString().split('T')[0],
        streakDays: 1,
        targetReached: false
      },
      levelProgress: {
        1: { unlocked: true, practiceScore: 0, practiceAttempts: 0, examScore: null, examCompleted: false, studied: false }
      },
      lastVisitedLevelId: 1,
      bookmarks: [], // array of levelIds
      plannerTasks: [
        { id: 't1', text: 'Selesaikan 1 latihan level hari ini', done: false },
        { id: 't2', text: 'Kerjakan Kuis Harian', done: false },
        { id: 't3', text: 'Tinjau 1 rumus di Formula Book', done: false }
      ],
      notes: {}, // { [levelId]: string }
      gameStats: {
        played: 0,
        speedBest: 0,
        formulaBest: 0,
        tfBest: 0
      },
      scoreHistory: [],
      dailyQuiz: {
        dateKey: new Date().toISOString().split('T')[0],
        completed: false,
        score: null,
        expEarned: 0
      },
      leaderboardUserPoints: {
        daily: 0,
        weekly: 0,
        allTime: 0
      }
    };
  }

  ensureDefaults(parsed) {
    const def = this.getDefaultData();
    if (typeof parsed.onboardingCompleted !== 'boolean') parsed.onboardingCompleted = false;
    parsed.preferences = { ...def.preferences, ...(parsed.preferences || {}) };
    parsed.profile = { ...def.profile, ...(parsed.profile || {}) };
    if (typeof parsed.profile.coins !== 'number') parsed.profile.coins = 60;
    if (typeof parsed.profile.streakFreezes !== 'number') parsed.profile.streakFreezes = 0;
    if (!Array.isArray(parsed.profile.ownedChars)) parsed.profile.ownedChars = ['owl', 'cat', 'fox', 'frog'];
    parsed.dailyTarget = { ...def.dailyTarget, ...(parsed.dailyTarget || {}) };
    parsed.levelProgress = parsed.levelProgress || def.levelProgress;
    if (!parsed.lastVisitedLevelId) parsed.lastVisitedLevelId = 1;
    if (!Array.isArray(parsed.bookmarks)) parsed.bookmarks = [];
    if (!Array.isArray(parsed.plannerTasks)) parsed.plannerTasks = def.plannerTasks;
    if (!parsed.notes || typeof parsed.notes !== 'object') parsed.notes = {};
    parsed.gameStats = { ...def.gameStats, ...(parsed.gameStats || {}) };
    if (!Array.isArray(parsed.scoreHistory)) parsed.scoreHistory = [];
    parsed.dailyQuiz = { ...def.dailyQuiz, ...(parsed.dailyQuiz || {}) };
    parsed.leaderboardUserPoints = { ...def.leaderboardUserPoints, ...(parsed.leaderboardUserPoints || {}) };
    return parsed;
  }

  loadData() {
    try {
      const raw = localStorage.getItem(this.STORAGE_KEY);
      if (raw) {
        const parsed = this.ensureDefaults(JSON.parse(raw));
        this.verifyDailyReset(parsed);
        return parsed;
      }
    } catch (e) {
      console.warn("Error loading saved AlphaMath data, using defaults", e);
    }
    const fresh = this.getDefaultData();
    this.saveData(fresh);
    return fresh;
  }

  saveData(data = this.data) {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      console.error("Failed to save data to localStorage", e);
    }
  }

  resetAllData() {
    localStorage.removeItem(this.STORAGE_KEY);
    this.data = this.getDefaultData();
    this.saveData(this.data);
  }

  verifyDailyReset(data) {
    const today = new Date().toISOString().split('T')[0];
    if (data.dailyTarget.lastActiveDate !== today) {
      const last = new Date(data.dailyTarget.lastActiveDate);
      const now = new Date(today);
      const diffDays = Math.ceil(Math.abs(now - last) / (1000 * 60 * 60 * 24));

      if (diffDays === 1 && data.dailyTarget.targetReached) {
        data.dailyTarget.streakDays += 1;
      } else if (diffDays > 1) {
        if ((data.profile.streakFreezes || 0) > 0) {
          data.profile.streakFreezes -= 1;
        } else {
          data.dailyTarget.streakDays = 1;
        }
      }

      data.dailyTarget.todayExp = 0;
      data.dailyTarget.targetReached = false;
      data.dailyTarget.lastActiveDate = today;
      data.leaderboardUserPoints.daily = 0;

      if (data.dailyQuiz.dateKey !== today) {
        data.dailyQuiz = {
          dateKey: today,
          completed: false,
          score: null,
          expEarned: 0
        };
      }
    }
  }

  // --- USER PROFILE & LEVEL PROGRESSION (1 TO 50) ---
  getExpForNextLevel(level) {
    if (level >= 50) return 0;
    return Math.floor(100 + (level - 1) * 60);
  }

  getAvatarFrameTier(level) {
    const safeLevel = Math.max(1, Math.min(50, level));
    if (safeLevel >= 50) {
      return {
        tier: 11,
        name: "Mythic Alpha Transcendent",
        className: "frame-tier-mythic",
        description: "Puncak tingkat bingkai AlphaMath di Level 50."
      };
    }
    const tierIndex = Math.floor((safeLevel - 1) / 5) + 1;
    const tiers = [
      { tier: 1, name: "Bronze Initiate", className: "frame-tier-1", description: "Bingkai perunggu awal." },
      { tier: 2, name: "Silver Apprentice", className: "frame-tier-2", description: "Bingkai perak tingkat dua." },
      { tier: 3, name: "Golden Scholar", className: "frame-tier-3", description: "Bingkai emas pembelajar tekun." },
      { tier: 4, name: "Emerald Alchemist", className: "frame-tier-4", description: "Bingkai zamrud pengolah rumus." },
      { tier: 5, name: "Sapphire Tactician", className: "frame-tier-5", description: "Bingkai safir analis logika." },
      { tier: 6, name: "Amethyst Magister", className: "frame-tier-6", description: "Bingkai ametis tingkat menengah." },
      { tier: 7, name: "Ruby Grandmaster", className: "frame-tier-7", description: "Bingkai delima penjelajah tingkat tinggi." },
      { tier: 8, name: "Obsidian Archon", className: "frame-tier-8", description: "Bingkai obsidian ketahanan belajar." },
      { tier: 9, name: "Diamond Polymath", className: "frame-tier-9", description: "Bingkai intan lintas jenjang." },
      { tier: 10, name: "Celestial Sage", className: "frame-tier-10", description: "Bingkai puncak sebelum Level 50." }
    ];
    return tiers[tierIndex - 1] || tiers[0];
  }

  addExp(amount) {
    const prof = this.data.profile;
    prof.totalExp += amount;
    this.data.dailyTarget.todayExp += amount;

    if (this.data.dailyTarget.todayExp >= this.data.dailyTarget.targetExp) {
      this.data.dailyTarget.targetReached = true;
    }

    this.data.leaderboardUserPoints.daily += amount;
    this.data.leaderboardUserPoints.weekly += amount;
    this.data.leaderboardUserPoints.allTime += amount;

    let leveledUp = false;
    let newLevel = prof.level;

    if (prof.level < 50) {
      prof.currentExp += amount;
      while (prof.level < 50) {
        const required = this.getExpForNextLevel(prof.level);
        if (prof.currentExp >= required) {
          prof.currentExp -= required;
          prof.level += 1;
          leveledUp = true;
          newLevel = prof.level;
        } else {
          break;
        }
      }
    }

    this.saveData();
    return {
      leveledUp,
      newLevel,
      currentExp: prof.currentExp,
      requiredExp: this.getExpForNextLevel(prof.level),
      avatarFrame: this.getAvatarFrameTier(prof.level)
    };
  }

  // --- LEVEL PROGRESSION (1 - 160) ---
  getLevelState(levelId) {
    const id = parseInt(levelId, 10);
    if (!this.data.levelProgress[id]) {
      this.data.levelProgress[id] = {
        unlocked: id === 1,
        practiceScore: 0,
        practiceAttempts: 0,
        examScore: null,
        examCompleted: false,
        studied: false
      };
    }
    return this.data.levelProgress[id];
  }

  markLevelStudied(levelId) {
    const state = this.getLevelState(levelId);
    if (!state.studied) {
      state.studied = true;
      this.addExp(10);
    }
    this.data.lastVisitedLevelId = parseInt(levelId, 10);
    this.saveData();
    return state;
  }

  setLastVisitedLevel(levelId) {
    this.data.lastVisitedLevelId = parseInt(levelId, 10);
    this.saveData();
  }

  recordPracticeResult(levelId, score, expEarned, durationSeconds) {
    const id = parseInt(levelId, 10);
    const state = this.getLevelState(id);
    state.practiceAttempts += 1;
    if (score > state.practiceScore) state.practiceScore = score;
    this.data.lastVisitedLevelId = id;

    const expResult = this.addExp(expEarned);
    this.addScoreHistory({
      type: 'Latihan',
      levelId: id,
      score,
      expEarned,
      durationSeconds,
      passed: score >= 75
    });

    this.saveData();
    return { state, expResult };
  }

  recordExamResult(levelId, score, expEarned, durationSeconds) {
    const id = parseInt(levelId, 10);
    const state = this.getLevelState(id);
    state.examScore = score;
    state.examCompleted = true;
    this.data.lastVisitedLevelId = id;

    let unlockedNext = false;
    if (score >= 70 && id < 200) {
      const nextState = this.getLevelState(id + 1);
      nextState.unlocked = true;
      unlockedNext = true;
    }

    const expResult = this.addExp(expEarned);
    this.addScoreHistory({
      type: 'Ujian',
      levelId: id,
      score,
      expEarned,
      durationSeconds,
      passed: score >= 70
    });

    this.saveData();
    return { state, expResult, unlockedNext };
  }

  recordDailyQuizResult(score, expEarned, durationSeconds) {
    this.data.dailyQuiz.completed = true;
    this.data.dailyQuiz.score = score;
    this.data.dailyQuiz.expEarned = expEarned;

    const expResult = this.addExp(expEarned);
    this.addScoreHistory({
      type: 'Kuis Harian',
      levelId: 0,
      score,
      expEarned,
      durationSeconds,
      passed: score >= 60
    });

    this.saveData();
    return { dailyQuiz: this.data.dailyQuiz, expResult };
  }

  recordGameResult(gameKey, score, expEarned) {
    this.data.gameStats.played += 1;
    if (gameKey === 'speed' && score > this.data.gameStats.speedBest) {
      this.data.gameStats.speedBest = score;
    } else if (gameKey === 'formula' && score > this.data.gameStats.formulaBest) {
      this.data.gameStats.formulaBest = score;
    } else if (gameKey === 'tf' && score > this.data.gameStats.tfBest) {
      this.data.gameStats.tfBest = score;
    }

    const expResult = this.addExp(expEarned);
    this.addScoreHistory({
      type: 'Mini Game',
      levelId: 0,
      score: Math.min(100, score),
      expEarned,
      durationSeconds: 0,
      passed: score >= 50
    });
    this.saveData();
    return expResult;
  }

  addScoreHistory(entry) {
    this.data.scoreHistory.unshift({
      id: Date.now() + '-' + Math.random().toString(36).substr(2, 5),
      date: new Date().toISOString(),
      type: entry.type,
      levelId: entry.levelId,
      score: entry.score,
      expEarned: entry.expEarned,
      durationSeconds: entry.durationSeconds || 0,
      passed: entry.passed
    });
    if (this.data.scoreHistory.length > 150) this.data.scoreHistory.pop();
    if (window.alphaCloud && window.alphaCloud.user) {
      window.alphaCloud.pushScoreEntry(entry);
    }
  }

  getScoreHistory() {
    return this.data.scoreHistory;
  }

  // --- BOOKMARKS & NOTES ---
  toggleBookmark(levelId) {
    const id = parseInt(levelId, 10);
    const idx = this.data.bookmarks.indexOf(id);
    let saved = false;
    if (idx === -1) {
      this.data.bookmarks.push(id);
      saved = true;
    } else {
      this.data.bookmarks.splice(idx, 1);
      saved = false;
    }
    this.saveData();
    return saved;
  }

  isBookmarked(levelId) {
    return this.data.bookmarks.includes(parseInt(levelId, 10));
  }

  saveNote(levelId, text) {
    this.data.notes[parseInt(levelId, 10)] = text;
    this.saveData();
  }

  getNote(levelId) {
    return this.data.notes[parseInt(levelId, 10)] || '';
  }

  // --- STUDY PLANNER ---
  addPlannerTask(text) {
    const clean = (text || '').trim().slice(0, 80);
    if (!clean) return;
    this.data.plannerTasks.push({
      id: 't-' + Date.now(),
      text: clean,
      done: false
    });
    this.saveData();
  }

  togglePlannerTask(id) {
    const task = this.data.plannerTasks.find(t => t.id === id);
    if (task) {
      task.done = !task.done;
      this.saveData();
    }
  }

  deletePlannerTask(id) {
    this.data.plannerTasks = this.data.plannerTasks.filter(t => t.id !== id);
    this.saveData();
  }

  // --- ACHIEVEMENTS (from PDF §10) ---
  getAchievements() {
    const progValues = Object.values(this.data.levelProgress || {});
    const totalAttempts = progValues.reduce((s, p) => s + (p.practiceAttempts || 0), 0);
    const examsPassed = progValues.filter(p => p.examCompleted && p.examScore >= 70).length;
    const highQuiz = this.data.scoreHistory.some(h => h.score >= 90);
    const sdDone = Object.entries(this.data.levelProgress || {}).filter(([id, p]) => Number(id) <= 40 && p.examCompleted && p.examScore >= 70).length;
    const smpDone = Object.entries(this.data.levelProgress || {}).filter(([id, p]) => Number(id) >= 41 && Number(id) <= 80 && p.examCompleted && p.examScore >= 70).length;

    return [
      { id: 'first-step', name: 'First Step', desc: 'Selesaikan 1 sesi latihan pertama.', unlocked: totalAttempts >= 1 },
      { id: 'math-beginner', name: 'Math Beginner', desc: 'Lulus ujian 3 level matematika.', unlocked: examsPassed >= 3 },
      { id: 'algebra-master', name: 'Algebra Master', desc: 'Lulus 1 level jenjang SMP (Level 41–80).', unlocked: smpDone >= 1 },
      { id: 'geometry-hero', name: 'Geometry Hero', desc: 'Tandai selesai atau lulus 5 materi SD.', unlocked: sdDone >= 5 },
      { id: 'quiz-champion', name: 'Quiz Champion', desc: 'Raih nilai minimal 90 pada latihan, ujian, atau kuis.', unlocked: highQuiz },
      { id: 'math-legend', name: 'Math Legend', desc: 'Capai total 1.000 EXP atau Level 10 pengguna.', unlocked: this.data.profile.totalExp >= 1000 || this.data.profile.level >= 10 }
    ];
  }

  // --- LEADERBOARDS ---
  getLeaderboard(period = 'daily') {
    const userPts = period === 'daily'
      ? this.data.leaderboardUserPoints.daily
      : (period === 'weekly' ? this.data.leaderboardUserPoints.weekly : this.data.leaderboardUserPoints.allTime);

    const baseCompetitors = [
      { name: "Eulerian_Mind", level: 48, avatar: "pi", daily: 420, weekly: 2850, allTime: 18450 },
      { name: "AdaLovelace99", level: 45, avatar: "integral", daily: 380, weekly: 2420, allTime: 16200 },
      { name: "Gauss_Prime", level: 41, avatar: "sigma", daily: 310, weekly: 2150, allTime: 14300 },
      { name: "RamanujanSpirit", level: 39, avatar: "infinity", daily: 290, weekly: 1980, allTime: 12900 },
      { name: "Hypatia_Math", level: 35, avatar: "delta", daily: 240, weekly: 1650, allTime: 11200 },
      { name: "NewtonGravity", level: 32, avatar: "theta", daily: 210, weekly: 1480, allTime: 9800 },
      { name: "NoetherAlgebra", level: 28, avatar: "phi", daily: 180, weekly: 1290, allTime: 8400 },
      { name: "PascalGeometry", level: 25, avatar: "omega", daily: 150, weekly: 1050, allTime: 7100 },
      { name: "TuringCipher", level: 22, avatar: "lambda", daily: 120, weekly: 880, allTime: 5900 },
      { name: "FibonacciSpiral", level: 18, avatar: "alpha", daily: 90, weekly: 670, allTime: 4600 }
    ];

    const list = baseCompetitors.map(c => ({
      name: c.name,
      level: c.level,
      avatar: c.avatar,
      points: c[period],
      isUser: false
    }));

    list.push({
      name: `${this.data.profile.name || "Kamu"} (Kamu)`,
      level: this.data.profile.level,
      avatar: this.data.profile.avatarIcon,
      points: userPts,
      isUser: true
    });

    list.sort((a, b) => b.points - a.points);
    return list.map((item, idx) => ({ ...item, rank: idx + 1 }));
  }

  // --- PREFERENCES ---
  completeOnboarding(name, tier, targetExp) {
    if (name && name.trim()) this.data.profile.name = name.trim().slice(0, 24);
    if (tier) this.data.preferences.tier = tier;
    if (targetExp) this.data.dailyTarget.targetExp = parseInt(targetExp, 10) || 200;
    this.data.onboardingCompleted = true;
    this.saveData();
  }

  setFontSize(size) {
    this.data.preferences.fontSize = size === 'large' ? 'large' : 'normal';
    this.saveData();
  }

  setOwlOutfit(outfitId) {
    this.data.profile.owlOutfit = outfitId;
    this.saveData();
  }

  addCoins(amount) {
    this.data.profile.coins = Math.max(0, (this.data.profile.coins || 0) + amount);
    this.saveData();
    return this.data.profile.coins;
  }

  buyShopItem(itemId, cost, type) {
    const coins = this.data.profile.coins || 0;
    if (coins < cost) return { ok: false, reason: 'Koin Alpha belum cukup.' };
    if (type === 'char') {
      if ((this.data.profile.ownedChars || []).includes(itemId)) {
        return { ok: false, reason: 'Karakter ini sudah kamu miliki.' };
      }
      this.data.profile.coins -= cost;
      this.data.profile.ownedChars.push(itemId);
      this.saveData();
      return { ok: true, coins: this.data.profile.coins };
    }
    if (type === 'freeze') {
      this.data.profile.coins -= cost;
      this.data.profile.streakFreezes = (this.data.profile.streakFreezes || 0) + 1;
      this.saveData();
      return { ok: true, coins: this.data.profile.coins, freezes: this.data.profile.streakFreezes };
    }
    return { ok: false, reason: 'Item tidak ditemukan.' };
  }

  setDuelChar(charId) {
    this.data.profile.duelChar = charId;
    this.saveData();
  }

  setParentPin(pin) {
    this.data.parentPin = (pin || '').replace(/\D/g, '').slice(0, 4);
    this.saveData();
  }

  exportJsonString() {
    return JSON.stringify(this.data, null, 2);
  }

  exportHistoryCsv() {
    const rows = [['Waktu', 'Jenis', 'Level', 'Skor', 'EXP', 'Status']];
    (this.data.scoreHistory || []).forEach(h => {
      rows.push([h.date, h.type, h.levelId > 0 ? h.levelId : '-', h.score, h.expEarned, h.passed ? 'Lulus' : 'Ulangi']);
    });
    return rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
  }

  updateProfileName(name) {
    if (name && name.trim()) {
      this.data.profile.name = name.trim().slice(0, 24);
      this.saveData();
      if (window.alphaCloud && window.alphaCloud.user) window.alphaCloud.pushFullState(this.data);
    }
  }

  updateAvatarIcon(icon) {
    this.data.profile.avatarIcon = icon;
    this.saveData();
    if (window.alphaCloud && window.alphaCloud.user) window.alphaCloud.pushFullState(this.data);
  }

  updateDailyTargetExp(target) {
    const val = parseInt(target, 10);
    if (val >= 50 && val <= 1000) {
      this.data.dailyTarget.targetExp = val;
      this.saveData();
      if (window.alphaCloud && window.alphaCloud.user) window.alphaCloud.pushFullState(this.data);
    }
  }
}

window.alphaStorage = new AlphaStorage();
