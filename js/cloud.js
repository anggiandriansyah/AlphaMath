/**
 * ALPHAMATH CLOUD SYNC & AUTH MODULE (SUPABASE)
 * - Username + Password authentication (mapped internally to <username>@alphamath.app)
 * - Auto-syncs profile, level progress, score history, and leaderboard_entries
 * - Fetches REAL online leaderboard from Supabase (falls back gracefully when offline)
 * - Only uses the public Publishable Key (RLS enforced on all tables)
 */

class AlphaCloud {
  constructor() {
    this.config = window.ALPHAMATH_SUPABASE_CONFIG || {};
    this.client = null;
    this.user = null;
    this.username = localStorage.getItem('ALPHAMATH_CLOUD_USERNAME') || null;
    this.init();
  }

  init() {
    if (!window.supabase || !this.config.url || !this.config.publishableKey) {
      return;
    }
    try {
      this.client = window.supabase.createClient(this.config.url, this.config.publishableKey, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: false
        }
      });
    } catch (e) {
      console.warn('Supabase init failed (running offline):', e);
    }
  }

  isAvailable() {
    return Boolean(this.client && navigator.onLine);
  }

  normalizeUsername(raw) {
    return (raw || '').toLowerCase().trim().replace(/[^a-z0-9_.-]/g, '');
  }

  usernameToEmail(username) {
    return `${this.normalizeUsername(username)}@alphamath.app`;
  }

  async restoreSession() {
    if (!this.client) return null;
    try {
      const { data, error } = await this.client.auth.getSession();
      if (error || !data?.session) {
        this.user = null;
        return null;
      }
      this.user = data.session.user;
      const email = this.user.email || '';
      if (email.endsWith('@alphamath.app')) {
        this.username = email.replace('@alphamath.app', '');
        localStorage.setItem('ALPHAMATH_CLOUD_USERNAME', this.username);
      }
      return this.user;
    } catch (e) {
      console.warn('Could not restore Supabase session:', e);
      return null;
    }
  }

  async signUp(rawUsername, password, displayName, tier, targetExp) {
    if (!this.isAvailable()) {
      return { ok: false, error: 'Tidak ada koneksi internet. Coba lagi saat online.' };
    }
    const username = this.normalizeUsername(rawUsername);
    if (username.length < 3 || username.length > 20) {
      return { ok: false, error: 'Username harus 3–20 karakter (huruf, angka, titik, atau _).' };
    }
    if (!password || password.length < 6) {
      return { ok: false, error: 'Password minimal 6 karakter.' };
    }

    const email = this.usernameToEmail(username);
    const { data, error } = await this.client.auth.signUp({ email, password });

    if (error) {
      if (error.message && error.message.toLowerCase().includes('already')) {
        return { ok: false, error: `Username "${username}" sudah dipakai. Silakan pilih yang lain atau masuk.` };
      }
      return { ok: false, error: error.message || 'Gagal membuat akun.' };
    }

    if (!data?.user) {
      return { ok: false, error: 'Akun tidak berhasil dibuat.' };
    }

    this.user = data.user;
    this.username = username;
    localStorage.setItem('ALPHAMATH_CLOUD_USERNAME', username);

    // If session exists immediately (Confirm email disabled), push initial profile & leaderboard
    if (data.session) {
      const storage = window.alphaStorage;
      storage.completeOnboarding(displayName || username, tier, targetExp);
      await this.pushFullState(storage.data);
    } else {
      return {
        ok: true,
        needsConfirm: true,
        username,
        message: 'Akun dibuat. Konfirmasi email perlu dinonaktifkan di Supabase Auth agar bisa langsung masuk.'
      };
    }

    return { ok: true, username, user: this.user };
  }

  async signIn(rawUsername, password) {
    if (!this.isAvailable()) {
      return { ok: false, error: 'Tidak ada koneksi internet. Coba lagi saat online.' };
    }
    const username = this.normalizeUsername(rawUsername);
    if (!username || !password) {
      return { ok: false, error: 'Masukkan username dan password.' };
    }

    const email = this.usernameToEmail(username);
    const { data, error } = await this.client.auth.signInWithPassword({ email, password });

    if (error) {
      return { ok: false, error: 'Username atau password tidak sesuai.' };
    }

    this.user = data.user;
    this.username = username;
    localStorage.setItem('ALPHAMATH_CLOUD_USERNAME', username);

    // Pull saved progress from cloud into localStorage
    await this.pullFullState(window.alphaStorage);
    return { ok: true, username, user: this.user };
  }

  async signOut() {
    if (this.client) {
      try {
        await this.client.auth.signOut();
      } catch (_) {}
    }
    this.user = null;
    this.username = null;
    localStorage.removeItem('ALPHAMATH_CLOUD_USERNAME');
  }

  async pushFullState(localData) {
    if (!this.isAvailable() || !this.user) return false;
    const uid = this.user.id;
    const prof = localData.profile;
    const dt = localData.dailyTarget;
    const pts = localData.leaderboardUserPoints;

    try {
      await this.client.from('profiles').upsert({
        id: uid,
        display_name: prof.name || this.username || 'Pelajar Alpha',
        avatar_icon: prof.avatarIcon || 'sigma',
        user_level: Math.max(1, Math.min(50, prof.level || 1)),
        current_exp: prof.currentExp || 0,
        total_exp: prof.totalExp || 0,
        daily_target_exp: Math.max(50, Math.min(1000, dt.targetExp || 200)),
        today_exp: dt.todayExp || 0,
        streak_days: Math.max(1, dt.streakDays || 1),
        last_active_date: dt.lastActiveDate || new Date().toISOString().split('T')[0],
        updated_at: new Date().toISOString()
      }, { onConflict: 'id' });

      await this.client.from('leaderboard_entries').upsert({
        user_id: uid,
        display_name: prof.name || this.username || 'Pelajar Alpha',
        avatar_icon: prof.avatarIcon || 'sigma',
        user_level: Math.max(1, Math.min(50, prof.level || 1)),
        daily_points: pts.daily || 0,
        weekly_points: pts.weekly || 0,
        all_time_points: pts.allTime || 0,
        tier: localData.preferences?.tier || 'SD',
        updated_at: new Date().toISOString()
      }, { onConflict: 'user_id' });

      // Sync unlocked/practiced levels
      const levelRows = Object.entries(localData.levelProgress || {}).map(([id, st]) => ({
        user_id: uid,
        level_id: Number(id),
        unlocked: Boolean(st.unlocked),
        practice_score: st.practiceScore || 0,
        practice_attempts: st.practiceAttempts || 0,
        exam_score: st.examScore === null || st.examScore === undefined ? null : Number(st.examScore),
        exam_completed: Boolean(st.examCompleted),
        updated_at: new Date().toISOString()
      }));

      if (levelRows.length > 0) {
        await this.client.from('level_progress').upsert(levelRows, { onConflict: 'user_id,level_id' });
      }
      return true;
    } catch (e) {
      console.warn('Cloud push skipped:', e);
      return false;
    }
  }

  async pushScoreEntry(entry) {
    if (!this.isAvailable() || !this.user) return false;
    const allowedType = ['Latihan', 'Ujian', 'Kuis Harian'].includes(entry.type) ? entry.type : 'Latihan';
    try {
      await this.client.from('score_history').insert({
        user_id: this.user.id,
        entry_type: allowedType,
        level_id: Math.max(0, Math.min(160, Number(entry.levelId) || 0)),
        score: Math.max(0, Math.min(100, Number(entry.score) || 0)),
        exp_earned: Math.max(0, Number(entry.expEarned) || 0),
        duration_seconds: Math.max(0, Number(entry.durationSeconds) || 0),
        passed: Boolean(entry.passed)
      });
      await this.pushFullState(window.alphaStorage.data);
      return true;
    } catch (e) {
      console.warn('Score push skipped:', e);
      return false;
    }
  }

  async pullFullState(storage) {
    if (!this.isAvailable() || !this.user) return false;
    const uid = this.user.id;
    try {
      const [{ data: prof }, { data: levels }, { data: lb }, { data: hist }] = await Promise.all([
        this.client.from('profiles').select('*').eq('id', uid).maybeSingle(),
        this.client.from('level_progress').select('*').eq('user_id', uid),
        this.client.from('leaderboard_entries').select('*').eq('user_id', uid).maybeSingle(),
        this.client.from('score_history').select('*').eq('user_id', uid).order('created_at', { ascending: false }).limit(100)
      ]);

      if (prof) {
        storage.data.profile.name = prof.display_name || storage.data.profile.name;
        storage.data.profile.avatarIcon = prof.avatar_icon || 'sigma';
        storage.data.profile.level = prof.user_level || 1;
        storage.data.profile.currentExp = prof.current_exp || 0;
        storage.data.profile.totalExp = prof.total_exp || 0;
        storage.data.dailyTarget.targetExp = prof.daily_target_exp || 200;
        storage.data.dailyTarget.todayExp = prof.today_exp || 0;
        storage.data.dailyTarget.streakDays = prof.streak_days || 1;
        storage.data.dailyTarget.lastActiveDate = prof.last_active_date || storage.data.dailyTarget.lastActiveDate;
        storage.data.onboardingCompleted = true;
      }

      if (Array.isArray(levels) && levels.length > 0) {
        levels.forEach(row => {
          storage.data.levelProgress[row.level_id] = {
            unlocked: Boolean(row.unlocked),
            practiceScore: row.practice_score || 0,
            practiceAttempts: row.practice_attempts || 0,
            examScore: row.exam_score,
            examCompleted: Boolean(row.exam_completed),
            studied: Boolean(row.exam_completed || (row.practice_attempts || 0) > 0)
          };
        });
      }

      if (lb) {
        storage.data.leaderboardUserPoints.daily = lb.daily_points || 0;
        storage.data.leaderboardUserPoints.weekly = lb.weekly_points || 0;
        storage.data.leaderboardUserPoints.allTime = lb.all_time_points || 0;
      }

      if (Array.isArray(hist) && hist.length > 0) {
        storage.data.scoreHistory = hist.map(h => ({
          id: `cloud-${h.id}`,
          date: h.created_at,
          type: h.entry_type,
          levelId: h.level_id,
          score: h.score,
          expEarned: h.exp_earned,
          durationSeconds: h.duration_seconds,
          passed: h.passed
        }));
      }

      storage.saveData();
      return true;
    } catch (e) {
      console.warn('Cloud pull skipped:', e);
      return false;
    }
  }

  async fetchOnlineLeaderboard(period = 'daily') {
    if (!this.isAvailable()) return null;
    const col = period === 'daily' ? 'daily_points' : (period === 'weekly' ? 'weekly_points' : 'all_time_points');
    try {
      const { data, error } = await this.client
        .from('leaderboard_entries')
        .select('user_id, display_name, avatar_icon, user_level, tier, daily_points, weekly_points, all_time_points')
        .order(col, { ascending: false })
        .limit(50);

      if (error || !Array.isArray(data)) return null;
      return data.map((row, idx) => ({
        rank: idx + 1,
        name: row.display_name + (this.user && row.user_id === this.user.id ? ' (Kamu)' : ''),
        level: row.user_level || 1,
        tier: row.tier || 'SD',
        avatar: row.avatar_icon || 'sigma',
        points: row[col] || 0,
        isUser: Boolean(this.user && row.user_id === this.user.id),
        isOnline: true
      }));
    } catch (e) {
      console.warn('Online leaderboard fetch skipped:', e);
      return null;
    }
  }

  /* --- REALTIME 1V1 DUEL CHANNEL (Supabase Broadcast) --- */
  joinDuelChannel(roomCode, onEvent) {
    if (!this.isAvailable()) return null;
    this.leaveDuelChannel();
    const cleanCode = String(roomCode || '').replace(/\D/g, '').slice(0, 6);
    if (cleanCode.length !== 6) return null;

    const channel = this.client.channel(`duel-room-${cleanCode}`, {
      config: { broadcast: { self: false, ack: false } }
    });

    const events = ['join', 'welcome', 'start', 'answer', 'finish', 'leave'];
    events.forEach(evt => {
      channel.on('broadcast', { event: evt }, ({ payload }) => {
        if (typeof onEvent === 'function') onEvent(evt, payload || {});
      });
    });

    channel.subscribe(status => {
      if (typeof onEvent === 'function') onEvent('status', { status });
    });

    this.duelChannel = channel;
    this.duelChannelCode = cleanCode;
    return channel;
  }

  async sendDuelEvent(event, payload = {}) {
    if (!this.duelChannel) return false;
    try {
      await this.duelChannel.send({
        type: 'broadcast',
        event,
        payload
      });
      return true;
    } catch (e) {
      console.warn('Duel broadcast failed:', e);
      return false;
    }
  }

  leaveDuelChannel() {
    if (this.duelChannel && this.client) {
      try {
        this.client.removeChannel(this.duelChannel);
      } catch (_) {}
    }
    this.duelChannel = null;
    this.duelChannelCode = null;
  }
}

window.alphaCloud = new AlphaCloud();
