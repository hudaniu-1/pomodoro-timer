/** LocalStorage 键与类型，带 JSON 解析保护 */

export const STORAGE_KEYS = {
  settings: "pomodoro-settings",
  stats: "pomodoro-stats",
} as const;

export interface PomodoroSettings {
  workMinutes: number;
  breakMinutes: number;
}

/**
 * 番茄完成统计：按本地日历日累计；旧版仅 totalCompleted 时迁入 legacyTotal。
 */
export interface PomodoroStats {
  byDate: Record<string, number>;
  /** 旧数据仅有累计数时保留，只参与「累计」求和 */
  legacyTotal?: number;
}

const DEFAULT_SETTINGS: PomodoroSettings = {
  workMinutes: 25,
  breakMinutes: 5,
};

const DEFAULT_STATS: PomodoroStats = {
  byDate: {},
};

function safeParse<T>(raw: string | null, fallback: T): T {
  if (raw == null || raw === "") return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function isValidSettings(v: unknown): v is PomodoroSettings {
  if (v == null || typeof v !== "object") return false;
  const o = v as Record<string, unknown>;
  return (
    typeof o.workMinutes === "number" &&
    typeof o.breakMinutes === "number" &&
    o.workMinutes >= 1 &&
    o.workMinutes <= 120 &&
    o.breakMinutes >= 1 &&
    o.breakMinutes <= 120
  );
}

/** 本地时区的日历日键 YYYY-MM-DD */
export function formatLocalDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function sanitizeByDate(
  input: Record<string, unknown>,
): Record<string, number> {
  const out: Record<string, number> = {};
  for (const [k, v] of Object.entries(input)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(k)) continue;
    const n = typeof v === "number" ? v : Number(v);
    if (Number.isFinite(n) && n >= 0) out[k] = Math.floor(n);
  }
  return out;
}

function normalizeStats(raw: unknown): PomodoroStats {
  if (raw == null || typeof raw !== "object") return { ...DEFAULT_STATS };
  const o = raw as Record<string, unknown>;

  if (o.byDate != null && typeof o.byDate === "object" && !Array.isArray(o.byDate)) {
    const byDate = sanitizeByDate(o.byDate as Record<string, unknown>);
    const legacy =
      typeof o.legacyTotal === "number" && o.legacyTotal >= 0
        ? Math.floor(o.legacyTotal)
        : undefined;
    return { byDate, ...(legacy !== undefined ? { legacyTotal: legacy } : {}) };
  }

  /* 旧版 { totalCompleted } */
  if (typeof o.totalCompleted === "number" && o.totalCompleted >= 0) {
    return {
      byDate: {},
      legacyTotal: Math.floor(o.totalCompleted),
    };
  }

  return { ...DEFAULT_STATS };
}

/** 累计完成（含旧版迁入的 legacyTotal） */
export function getTotalCompleted(stats: PomodoroStats): number {
  const fromDays = Object.values(stats.byDate).reduce((a, b) => a + b, 0);
  return fromDays + (stats.legacyTotal ?? 0);
}

/** 今日完成（仅按日记录，不含 legacyTotal） */
export function getTodayCount(stats: PomodoroStats, now = new Date()): number {
  const key = formatLocalDateKey(now);
  return stats.byDate[key] ?? 0;
}

/** 本周一至周日本地日历上的完成数之和 */
export function startOfLocalWeekMonday(d: Date): Date {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const dow = x.getDay();
  const delta = dow === 0 ? -6 : 1 - dow;
  x.setDate(x.getDate() + delta);
  return x;
}

export function endOfLocalWeekSunday(d: Date): Date {
  const start = startOfLocalWeekMonday(d);
  const end = new Date(start);
  end.setDate(end.getDate() + 6);
  return end;
}

function* eachLocalDateKeyInRange(start: Date, end: Date): Generator<string> {
  const cur = new Date(start.getFullYear(), start.getMonth(), start.getDate());
  const last = new Date(end.getFullYear(), end.getMonth(), end.getDate());
  while (cur <= last) {
    yield formatLocalDateKey(cur);
    cur.setDate(cur.getDate() + 1);
  }
}

export function getThisWeekCount(stats: PomodoroStats, now = new Date()): number {
  const start = startOfLocalWeekMonday(now);
  const end = endOfLocalWeekSunday(now);
  let sum = 0;
  for (const key of eachLocalDateKeyInRange(start, end)) {
    sum += stats.byDate[key] ?? 0;
  }
  return sum;
}

/** 完成一个工作番茄后写入今日 */
export function recordCompletedPomodoro(stats: PomodoroStats): PomodoroStats {
  const key = formatLocalDateKey(new Date());
  return {
    ...stats,
    byDate: {
      ...stats.byDate,
      [key]: (stats.byDate[key] ?? 0) + 1,
    },
  };
}

export function loadSettings(): PomodoroSettings {
  const parsed = safeParse<PomodoroSettings | unknown>(
    localStorage.getItem(STORAGE_KEYS.settings),
    DEFAULT_SETTINGS,
  );
  return isValidSettings(parsed) ? parsed : DEFAULT_SETTINGS;
}

export function saveSettings(settings: PomodoroSettings): void {
  try {
    localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
  } catch {
    /* 配额或隐私模式 */
  }
}

export function loadStats(): PomodoroStats {
  const parsed = safeParse<unknown>(
    localStorage.getItem(STORAGE_KEYS.stats),
    null,
  );
  return normalizeStats(parsed);
}

export function saveStats(stats: PomodoroStats): void {
  try {
    localStorage.setItem(STORAGE_KEYS.stats, JSON.stringify(stats));
  } catch {
    /* ignore */
  }
}
