(function (global) {
  "use strict";

  const PREFIX = "playroom:";
  const VERSION = 1;

  function read(key, fallback) {
    try {
      const value = global.localStorage.getItem(key);
      return value ? JSON.parse(value) : fallback;
    } catch {
      return fallback;
    }
  }

  function write(key, value) {
    try {
      global.localStorage.setItem(key, JSON.stringify(value));
      global.dispatchEvent(new CustomEvent("playroom:storage", { detail: { key } }));
      return true;
    } catch {
      return false;
    }
  }

  function gameKey(slug, type) {
    return PREFIX + "game:" + slug + ":" + type;
  }

  function getAchievements(slug) {
    const data = read(gameKey(slug, "achievements"), null);
    return data && data.schemaVersion === VERSION && data.gameSlug === slug
      ? data
      : { schemaVersion: VERSION, gameSlug: slug, achievements: [] };
  }

  function defineAchievements(slug, definitions) {
    const current = getAchievements(slug);
    const existing = new Map(current.achievements.map((item) => [item.id, item]));
    const achievements = definitions.map((definition) => {
      const previous = existing.get(definition.id);
      return {
        id: definition.id,
        title: definition.title,
        description: definition.description,
        target: definition.target,
        progress: previous ? Math.max(0, Math.min(definition.target, previous.progress || 0)) : 0,
        unlocked: Boolean(previous && previous.unlocked),
        unlockedAt: previous && previous.unlockedAt ? previous.unlockedAt : null
      };
    });
    write(gameKey(slug, "achievements"), {
      schemaVersion: VERSION,
      gameSlug: slug,
      achievements
    });
    return achievements;
  }

  function updateAchievementProgress(slug, id, progress) {
    const data = getAchievements(slug);
    const achievement = data.achievements.find((item) => item.id === id);
    if (!achievement || achievement.unlocked) return false;
    achievement.progress = Math.max(achievement.progress || 0, Math.min(achievement.target, Math.max(0, progress)));
    if (achievement.progress >= achievement.target) {
      achievement.unlocked = true;
      achievement.unlockedAt = new Date().toISOString();
    }
    return write(gameKey(slug, "achievements"), data);
  }

  function unlockAchievement(slug, id) {
    const data = getAchievements(slug);
    const achievement = data.achievements.find((item) => item.id === id);
    if (!achievement || achievement.unlocked) return false;
    achievement.progress = achievement.target;
    achievement.unlocked = true;
    achievement.unlockedAt = new Date().toISOString();
    return write(gameKey(slug, "achievements"), data);
  }

  function getStats(slug) {
    return read(gameKey(slug, "stats"), { schemaVersion: VERSION, gameSlug: slug });
  }

  function saveStats(slug, updates) {
    const current = getStats(slug);
    return write(gameKey(slug, "stats"), {
      ...current,
      ...updates,
      schemaVersion: VERSION,
      gameSlug: slug,
      updatedAt: new Date().toISOString()
    });
  }

  global.PlayroomStorage = Object.freeze({
    schemaVersion: VERSION,
    getAchievements,
    defineAchievements,
    updateAchievementProgress,
    unlockAchievement,
    getStats,
    saveStats
  });
})(window);
