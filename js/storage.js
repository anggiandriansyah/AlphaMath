/**
 * ALPHAMATH STATE & PROGRESSION MANAGER
 * Handles localStorage persistence, 50-Level User RPG System,
 * Avatar Frames, Daily EXP Target & Streak, Leaderboards, and Score History.
 */

class AlphaStorage {
  constructor() {
    this.STORAGE_KEY = 'ALPHAMATH_USER_DATA_V1';
    this.data = this.loadData();
  }

  getDefaultData() {
    return {
      profile: {
        name: 'Matematikawan Alpha',
        level: 1, // 1 - 50 max
        currentExp: 0,
        totalExp: 0,
        avatarIcon: 'sigma', // avatar symbol
        joinedDate: new Date().toISOString()
      },
      dailyTarget: {
        targetExp: 200,
        todayExp: 0,
        lastActiveDate: new Date().toISOString().split('T')[0],
        streakDays: 1,
        targetReached: false
      },
      // Level progress map: { [levelId]: { unlocked, practiceScore, practiceAttempts, examScore, examCompleted } }
      levelProgress: {
        1: { unlocked: true, practiceScore: 0, practiceAttempts: 0, examScore: null, examCompleted: false }
      },
      // Score History entries: [{ id, date, type, levelId, title, score, expEarned, timeSpent }]
      scoreHistory: [],
      // Daily Quiz: { dateKey, completed, score, expEarned }
      dailyQuiz: {
        dateKey: new Date().toISOString().split('T')[0],
        completed: false,
        score: null,
        expEarned: 0
      },
      // Leaderboard offline state / simulated peers
      leaderboardUserPoints: {
        daily: 0,
        weekly: 0,
        allTime: 0
      }
    };
  }

  loadData() {
    try {
      const raw = localStorage.getItem(this.STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        // Ensure today's date check for daily reset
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

  verifyDailyReset(data) {
    const today = new Date().toISOString().split('T')[0];
    if (data.dailyTarget.lastActiveDate !== today) {
      // Check if yesterday was active for streak
      const last = new Date(data.dailyTarget.lastActiveDate);
      const now = new Date(today);
      const diffTime = Math.abs(now - last);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays === 1 && data.dailyTarget.targetReached) {
        data.dailyTarget.streakDays += 1;
      } else if (diffDays > 1) {
        data.dailyTarget.streakDays = 1;
      }

      data.dailyTarget.todayExp = 0;
      data.dailyTarget.targetReached = false;
      data.dailyTarget.lastActiveDate = today;

      // Reset daily points on leaderboard
      data.leaderboardUserPoints.daily = 0;

      // Reset Daily quiz if new day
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

  // --- USER PROFILE & LEVEL PROGRESSION (LEVEL 1 TO 50) ---

  // EXP required to advance from `level` to `level + 1`
  getExpForNextLevel(level) {
    if (level >= 50) return 0;
    // Progressive curve: Level 1 requires 100 EXP, Level 50 requires ~3000 EXP
    return Math.floor(100 + (level - 1) * 60);
  }

  // Calculate tier of avatar frame based on level (every 5 levels)
  getAvatarFrameTier(level) {
    const safeLevel = Math.max(1, Math.min(50, level));
    if (safeLevel >= 50) {
      return {
        tier: 11,
        name: "Mythic Alpha Transcendent",
        className: "frame-tier-mythic",
        color: "#f59e0b",
        glow: "rgba(245, 158, 11, 0.4)",
        minLevel: 50,
        maxLevel: 50,
        description: "Puncak keagungan matematikawan Alpha tertinggi!"
      };
    }
    const tierIndex = Math.floor((safeLevel - 1) / 5) + 1; // 1 to 10
    const tiers = [
      { tier: 1, name: "Bronze Initiate", className: "frame-tier-1", color: "#b45309", glow: "rgba(180, 83, 9, 0.2)", minLevel: 1, maxLevel: 4, description: "Bingkai perunggu pembelajar mula." },
      { tier: 2, name: "Silver Apprentice", className: "frame-tier-2", color: "#94a3b8", glow: "rgba(148, 163, 184, 0.25)", minLevel: 5, maxLevel: 9, description: "Bingkai perak murid berbakat." },
      { tier: 3, name: "Golden Scholar", className: "frame-tier-3", color: "#eab308", glow: "rgba(234, 179, 8, 0.3)", minLevel: 10, maxLevel: 14, description: "Bingkai emas cendekiawan tekun." },
      { tier: 4, name: "Emerald Alchemist", className: "frame-tier-4", color: "#10b981", glow: "rgba(16, 185, 129, 0.3)", minLevel: 15, maxLevel: 19, description: "Bingkai zamrud formula presisi." },
      { tier: 5, name: "Sapphire Tactician", className: "frame-tier-5", color: "#0ea5e9", glow: "rgba(14, 165, 233, 0.3)", minLevel: 20, maxLevel: 24, description: "Bingkai safir analisis logika." },
      { tier: 6, name: "Amethyst Magister", className: "frame-tier-6", color: "#a855f7", glow: "rgba(168, 85, 247, 0.3)", minLevel: 25, maxLevel: 29, description: "Bingkai ametis magister perhitungan." },
      { tier: 7, name: "Ruby Grandmaster", className: "frame-tier-7", color: "#f43f5e", glow: "rgba(244, 63, 94, 0.35)", minLevel: 30, maxLevel: 34, description: "Bingkai delima master matematika." },
      { tier: 8, name: "Obsidian Archon", className: "frame-tier-8", color: "#64748b", glow: "rgba(100, 116, 139, 0.4)", minLevel: 35, maxLevel: 39, description: "Bingkai obsidian ketahanan logika." },
      { tier: 9, name: "Diamond Polymath", className: "frame-tier-9", color: "#38bdf8", glow: "rgba(56, 189, 248, 0.45)", minLevel: 40, maxLevel: 44, description: "Bingkai intan prisma kejeniusan." },
      { tier: 10, name: "Celestial Sage", className: "frame-tier-10", color: "#fbbf24", glow: "rgba(251, 191, 36, 0.5)", minLevel: 45, maxLevel: 49, description: "Bingkai bintang kosmik sang mahaguru." }
    ];
    return tiers[tierIndex - 1] || tiers[0];
  }

  // Add EXP, handle Level Ups (Max 50) and daily targets
  addExp(amount) {
    const prof = this.data.profile;
    prof.totalExp += amount;
    this.data.dailyTarget.todayExp += amount;

    // Check daily target
    if (this.data.dailyTarget.todayExp >= this.data.dailyTarget.targetExp) {
      this.data.dailyTarget.targetReached = true;
    }

    // Update leaderboard points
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

  // --- LEVEL PROGRESSION SYSTEM (1 - 160) ---

  getLevelState(levelId) {
    const id = parseInt(levelId, 10);
    if (!this.data.levelProgress[id]) {
      this.data.levelProgress[id] = {
        unlocked: id === 1,
        practiceScore: 0,
        practiceAttempts: 0,
        examScore: null,
        examCompleted: false
      };
    }
    return this.data.levelProgress[id];
  }

  // Save practice attempt (can be taken repeatedly)
  recordPracticeResult(levelId, score, expEarned, durationSeconds) {
    const state = this.getLevelState(levelId);
    state.practiceAttempts += 1;
    if (score > state.practiceScore) {
      state.practiceScore = score;
    }

    const expResult = this.addExp(expEarned);

    // Add to score history
    this.addScoreHistory({
      type: 'Latihan',
      levelId: parseInt(levelId, 10),
      score,
      expEarned,
      durationSeconds,
      passed: score >= 75
    });

    this.saveData();
    return { state, expResult };
  }

  // Save exam result (only once per level, unlocks next level if passed)
  recordExamResult(levelId, score, expEarned, durationSeconds) {
    const id = parseInt(levelId, 10);
    const state = this.getLevelState(id);
    
    // Exam can only be recorded once
    state.examScore = score;
    state.examCompleted = true;

    // Check if passed (score >= 70) to unlock next level
    let unlockedNext = false;
    if (score >= 70 && id < 160) {
      const nextState = this.getLevelState(id + 1);
      nextState.unlocked = true;
      unlockedNext = true;
    }

    const expResult = this.addExp(expEarned);

    // Add to score history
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

  // Record Daily Quiz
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

  // Add entry to Score History log
  addScoreHistory(entry) {
    const item = {
      id: Date.now() + '-' + Math.random().toString(36).substr(2, 5),
      date: new Date().toISOString(),
      type: entry.type,
      levelId: entry.levelId,
      score: entry.score,
      expEarned: entry.expEarned,
      durationSeconds: entry.durationSeconds || 0,
      passed: entry.passed
    };
    this.data.scoreHistory.unshift(item); // prepend newest
    // Cap history at 150 items
    if (this.data.scoreHistory.length > 150) {
      this.data.scoreHistory.pop();
    }
  }

  getScoreHistory() {
    return this.data.scoreHistory;
  }

  // --- LEADERBOARDS (Daily, Weekly, All-Time) ---
  getLeaderboard(period = 'daily') {
    const userPts = period === 'daily' 
      ? this.data.leaderboardUserPoints.daily 
      : (period === 'weekly' ? this.data.leaderboardUserPoints.weekly : this.data.leaderboardUserPoints.allTime);

    // Realistic simulated competitors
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

    const currentUserName = this.data.profile.name || "Kamu";
    const currentUserLevel = this.data.profile.level;
    const currentUserAvatar = this.data.profile.avatarIcon;

    const list = baseCompetitors.map(c => ({
      name: c.name,
      level: c.level,
      avatar: c.avatar,
      points: c[period],
      isUser: false
    }));

    // Add user into leaderboard
    list.push({
      name: `${currentUserName} (Kamu)`,
      level: currentUserLevel,
      avatar: currentUserAvatar,
      points: userPts,
      isUser: true
    });

    // Sort descending by points
    list.sort((a, b) => b.points - a.points);

    // Attach ranks
    return list.map((item, idx) => ({
      ...item,
      rank: idx + 1
    }));
  }

  // Update User Profile
  updateProfileName(name) {
    if (name && name.trim()) {
      this.data.profile.name = name.trim().slice(0, 24);
      this.saveData();
    }
  }

  updateAvatarIcon(icon) {
    this.data.profile.avatarIcon = icon;
    this.saveData();
  }

  updateDailyTargetExp(target) {
    const val = parseInt(target, 10);
    if (val >= 50 && val <= 1000) {
      this.data.dailyTarget.targetExp = val;
      this.saveData();
    }
  }
}

// Global storage singleton
window.alphaStorage = new AlphaStorage();
