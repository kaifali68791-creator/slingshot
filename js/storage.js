/**
 * Persistent progression & settings storage for Mini Slingshot Challenge.
 * Preserves `slingshot_progress` compatibility while adding stars, stats, and settings.
 */
(function (global) {
  'use strict';

  const PROGRESS_KEY = 'slingshot_progress';
  const SETTINGS_KEY = 'slingshot_settings';
  const TOTAL_LEVELS = 20;

  const DEFAULT_SETTINGS = {
    soundEnabled: true,
    musicEnabled: true,
    sfxVolume: 0.85,
    musicVolume: 0.65,
    trajectoryEnabled: true,
    vibrationEnabled: true,
    screenShakeEnabled: true,
    highQualityFx: true
  };

  function safeParse(raw, fallback) {
    if (!raw) return fallback;
    try {
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : fallback;
    } catch (e) {
      return fallback;
    }
  }

  const Settings = {
    load() {
      try {
        const stored = safeParse(localStorage.getItem(SETTINGS_KEY), {});
        return Object.assign({}, DEFAULT_SETTINGS, stored);
      } catch (e) {
        return Object.assign({}, DEFAULT_SETTINGS);
      }
    },
    save(next) {
      const merged = Object.assign({}, DEFAULT_SETTINGS, next || {});
      try {
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(merged));
      } catch (e) {
        // Ignore quota/private-mode storage errors
      }
      return merged;
    },
    get(key) {
      return this.load()[key];
    },
    set(key, value) {
      const current = this.load();
      current[key] = value;
      return this.save(current);
    },
    reset() {
      return this.save(DEFAULT_SETTINGS);
    }
  };

  const Progress = {
    key: PROGRESS_KEY,
    totalLevels: TOTAL_LEVELS,

    load() {
      const base = {
        unlocked: 1,
        completed: {},
        scores: {},
        stars: {},
        bestSingleScore: 0,
        totalKnockouts: 0,
        shotsFired: 0
      };
      try {
        const parsed = safeParse(localStorage.getItem(this.key), {});
        const merged = Object.assign(base, parsed);
        merged.unlocked = Math.min(TOTAL_LEVELS, Math.max(1, Number(merged.unlocked) || 1));
        merged.completed = merged.completed && typeof merged.completed === 'object' ? merged.completed : {};
        merged.scores = merged.scores && typeof merged.scores === 'object' ? merged.scores : {};
        merged.stars = merged.stars && typeof merged.stars === 'object' ? merged.stars : {};
        return merged;
      } catch (e) {
        return base;
      }
    },

    save(data) {
      try {
        localStorage.setItem(this.key, JSON.stringify(data));
      } catch (e) {
        // Ignore storage errors
      }
    },

    calculateStars(levelData, score, shotsLeft, totalTargets) {
      if (!levelData) return 1;
      const maxShots = Math.max(1, levelData.shots || 10);
      const shotsUsed = Math.max(1, maxShots - Math.max(0, shotsLeft));
      const efficiency = shotsLeft / maxShots;
      const targetBaseline = (totalTargets || 3) * 150;
      if (efficiency >= 0.35 || (shotsUsed <= Math.ceil(maxShots * 0.6) && score >= targetBaseline)) {
        return 3;
      }
      if (efficiency >= 0.15 || shotsLeft >= 1) {
        return 2;
      }
      return 1;
    },

    complete(level, score, starsEarned) {
      const d = this.load();
      const lvl = Math.min(TOTAL_LEVELS, Math.max(1, Number(level) || 1));
      const cleanScore = Math.max(0, Math.round(Number(score) || 0));
      const cleanStars = Math.min(3, Math.max(1, Number(starsEarned) || 1));
      const prevBest = Number(d.scores[lvl] || 0);

      d.completed[lvl] = true;
      d.scores[lvl] = Math.max(prevBest, cleanScore);
      d.stars[lvl] = Math.max(Number(d.stars[lvl] || 0), cleanStars);
      d.bestSingleScore = Math.max(Number(d.bestSingleScore || 0), cleanScore);
      if (lvl + 1 > d.unlocked) {
        d.unlocked = Math.min(TOTAL_LEVELS, lvl + 1);
      }
      this.save(d);
      return {
        isNewBest: cleanScore > prevBest,
        data: d
      };
    },

    recordStats(knockoutsDelta, shotsDelta) {
      const d = this.load();
      d.totalKnockouts = (Number(d.totalKnockouts) || 0) + (Number(knockoutsDelta) || 0);
      d.shotsFired = (Number(d.shotsFired) || 0) + (Number(shotsDelta) || 0);
      this.save(d);
    },

    getSummary() {
      const d = this.load();
      let totalScore = 0;
      let totalStars = 0;
      let completedCount = 0;
      for (let i = 1; i <= TOTAL_LEVELS; i += 1) {
        if (d.completed[i]) completedCount += 1;
        totalScore += Number(d.scores[i] || 0);
        totalStars += Number(d.stars[i] || 0);
      }
      return {
        unlocked: d.unlocked,
        completedCount: completedCount,
        totalLevels: TOTAL_LEVELS,
        totalScore: totalScore,
        bestSingleScore: Math.max(Number(d.bestSingleScore || 0) || 0, ...Object.values(d.scores).map((v) => Number(v) || 0), 0),
        totalStars: totalStars,
        maxStars: TOTAL_LEVELS * 3,
        totalKnockouts: Number(d.totalKnockouts || 0),
        shotsFired: Number(d.shotsFired || 0)
      };
    },

    resetAll() {
      try {
        localStorage.removeItem(this.key);
      } catch (e) {
        // Ignore
      }
      return this.load();
    }
  };

  function vibrate(pattern) {
    if (!Settings.get('vibrationEnabled')) return;
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(pattern);
      } catch (e) {
        // Ignore unsupported vibration errors
      }
    }
  }

  global.Settings = Settings;
  global.Progress = Progress;
  global.vibrate = vibrate;
})(window);
