import { useCallback, useEffect, useMemo, useState } from "react";
import { DurationSettings } from "./components/DurationSettings";
import { StatsSection } from "./components/StatsSection";
import { TimerControls } from "./components/TimerControls";
import { TimerDisplay } from "./components/TimerDisplay";
import { usePomodoroTimer } from "./hooks/usePomodoroTimer";
import {
  getNotificationPermission,
  requestNotificationPermission,
  showCountdownFinishedNotification,
} from "./lib/notifications";
import { playCountdownChime } from "./lib/playChime";
import {
  getThisWeekCount,
  getTodayCount,
  getTotalCompleted,
  loadSettings,
  loadStats,
  recordCompletedPomodoro,
  saveSettings,
  saveStats,
} from "./lib/storage";

function clampMinutes(n: number): number {
  if (!Number.isFinite(n)) return 1;
  return Math.min(120, Math.max(1, Math.round(n)));
}

export default function App() {
  const [workMinutes, setWorkMinutes] = useState(() => loadSettings().workMinutes);
  const [breakMinutes, setBreakMinutes] = useState(
    () => loadSettings().breakMinutes,
  );
  const [stats, setStats] = useState(() => loadStats());
  const [notifyPermission, setNotifyPermission] = useState(
    getNotificationPermission,
  );

  const onWorkSessionComplete = useCallback(() => {
    setStats((s) => {
      const next = recordCompletedPomodoro(s);
      saveStats(next);
      return next;
    });
  }, []);

  const onSegmentComplete = useCallback(
    (completedPhase: "work" | "break") => {
      playCountdownChime();
      showCountdownFinishedNotification(completedPhase);
    },
    [],
  );

  const timer = usePomodoroTimer({
    workMinutes,
    breakMinutes,
    onWorkSessionComplete,
    onSegmentComplete,
  });

  useEffect(() => {
    saveSettings({ workMinutes, breakMinutes });
  }, [workMinutes, breakMinutes]);

  /** 页面加载时请求通知权限（倒计时结束再发具体文案） */
  useEffect(() => {
    void requestNotificationPermission().then(setNotifyPermission);
  }, []);

  const setWork = useCallback((v: number) => {
    setWorkMinutes(clampMinutes(v));
  }, []);

  const setBreak = useCallback((v: number) => {
    setBreakMinutes(clampMinutes(v));
  }, []);

  const totalCompleted = useMemo(() => getTotalCompleted(stats), [stats]);
  const todayCount = useMemo(() => getTodayCount(stats), [stats]);
  const weekCount = useMemo(() => getThisWeekCount(stats), [stats]);

  const notifyStatusText = useMemo(() => {
    if (notifyPermission === "granted") return "已允许浏览器通知，倒计时结束会提醒。";
    if (notifyPermission === "denied")
      return "通知已被拒绝，请在浏览器站点设置中开启后刷新页面。";
    if (notifyPermission === "unsupported") return "当前环境不支持系统通知。";
    return "等待通知权限结果…";
  }, [notifyPermission]);

  return (
    <div className="min-h-dvh bg-surface text-foreground">
      <a
        href="#main"
        className="sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:m-0 focus:inline-block focus:h-auto focus:w-auto focus:overflow-visible focus:rounded-lg focus:bg-white focus:px-3 focus:py-2 focus:text-black focus:opacity-100"
      >
        跳到主内容
      </a>
      <header className="border-b border-white/5 px-4 py-6 text-center">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          番茄时钟
        </h1>
        <p className="mt-2 max-w-md mx-auto text-sm text-muted">
          专注与休息循环，进度仅保存在本机浏览器。
        </p>
        <p
          className="mt-2 max-w-md mx-auto text-xs text-muted"
          role="status"
          aria-live="polite"
        >
          {notifyStatusText}
        </p>
      </header>

      <main
        id="main"
        className="mx-auto flex max-w-lg flex-col gap-8 px-4 py-10 scroll-mt-4"
      >
        <TimerDisplay
          phase={timer.phase}
          remainingSeconds={timer.remainingSeconds}
        />
        <TimerControls
          isRunning={timer.isRunning}
          onStart={timer.start}
          onPause={timer.pause}
          onReset={timer.reset}
        />
        <StatsSection
          totalCompleted={totalCompleted}
          todayCount={todayCount}
          weekCount={weekCount}
        />
        <DurationSettings
          workMinutes={workMinutes}
          breakMinutes={breakMinutes}
          onWorkChange={setWork}
          onBreakChange={setBreak}
          disabled={timer.isRunning}
        />
      </main>
    </div>
  );
}
