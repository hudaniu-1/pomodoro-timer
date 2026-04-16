import { useCallback, useEffect, useRef, useState } from "react";

/** 当前阶段：工作或短休息 */
export type PomodoroPhase = "work" | "break";

export interface UsePomodoroTimerOptions {
  workMinutes: number;
  breakMinutes: number;
  /** 一个完整工作段结束（进入休息前）时调用，用于统计 */
  onWorkSessionComplete?: () => void;
  /** 某一阶段倒计时自然结束时调用（切换阶段前），用于通知等 */
  onSegmentComplete?: (completedPhase: PomodoroPhase) => void;
}

export interface UsePomodoroTimerResult {
  phase: PomodoroPhase;
  remainingSeconds: number;
  isRunning: boolean;
  start: () => void;
  pause: () => void;
  /** 将当前阶段剩余时间恢复为该阶段的满时长 */
  reset: () => void;
}

/**
 * 番茄钟计时：用结束时间戳减少后台节流带来的误差。
 * 运行中修改 workMinutes/breakMinutes 只影响下一阶段（通过 options 最新值切换）。
 */
export function usePomodoroTimer({
  workMinutes,
  breakMinutes,
  onWorkSessionComplete,
  onSegmentComplete,
}: UsePomodoroTimerOptions): UsePomodoroTimerResult {
  const [phase, setPhase] = useState<PomodoroPhase>("work");
  const [remainingSeconds, setRemainingSeconds] = useState(
    () => workMinutes * 60,
  );
  const [isRunning, setIsRunning] = useState(false);

  const endAtRef = useRef<number | null>(null);
  const phaseRef = useRef(phase);
  const isRunningRef = useRef(false);
  const onWorkDoneRef = useRef(onWorkSessionComplete);
  const onSegmentDoneRef = useRef(onSegmentComplete);
  const workMinRef = useRef(workMinutes);
  const breakMinRef = useRef(breakMinutes);

  phaseRef.current = phase;
  isRunningRef.current = isRunning;
  onWorkDoneRef.current = onWorkSessionComplete;
  onSegmentDoneRef.current = onSegmentComplete;
  workMinRef.current = workMinutes;
  breakMinRef.current = breakMinutes;

  const clearEndAt = useCallback(() => {
    endAtRef.current = null;
  }, []);

  const applyRemainingFromEndAt = useCallback(() => {
    const end = endAtRef.current;
    if (end == null) return;
    const sec = Math.max(0, Math.ceil((end - Date.now()) / 1000));
    setRemainingSeconds(sec);
  }, []);

  const transitionAfterWork = useCallback(() => {
    onWorkDoneRef.current?.();
    setPhase("break");
    phaseRef.current = "break";
    const next = breakMinRef.current * 60;
    setRemainingSeconds(next);
    endAtRef.current = Date.now() + next * 1000;
  }, []);

  const transitionAfterBreak = useCallback(() => {
    setPhase("work");
    phaseRef.current = "work";
    const next = workMinRef.current * 60;
    setRemainingSeconds(next);
    endAtRef.current = Date.now() + next * 1000;
  }, []);

  const handlePhaseComplete = useCallback(() => {
    const p = phaseRef.current;
    onSegmentDoneRef.current?.(p);
    if (p === "work") {
      onWorkDoneRef.current?.();
      transitionAfterWork();
    } else {
      transitionAfterBreak();
    }
  }, [transitionAfterBreak, transitionAfterWork]);

  useEffect(() => {
    if (!isRunning) return;

    const tick = () => {
      const end = endAtRef.current;
      if (end == null) return;
      const msLeft = end - Date.now();
      if (msLeft <= 0) {
        handlePhaseComplete();
        return;
      }
      setRemainingSeconds(Math.ceil(msLeft / 1000));
    };

    tick();
    const id = window.setInterval(tick, 250);
    return () => window.clearInterval(id);
  }, [isRunning, handlePhaseComplete]);

  const start = useCallback(() => {
    setIsRunning(true);
    const base =
      remainingSeconds > 0
        ? remainingSeconds
        : phaseRef.current === "work"
          ? workMinRef.current * 60
          : breakMinRef.current * 60;
    endAtRef.current = Date.now() + base * 1000;
    setRemainingSeconds(base);
  }, [remainingSeconds]);

  const pause = useCallback(() => {
    applyRemainingFromEndAt();
    clearEndAt();
    setIsRunning(false);
  }, [applyRemainingFromEndAt, clearEndAt]);

  const reset = useCallback(() => {
    clearEndAt();
    setIsRunning(false);
    const full =
      phaseRef.current === "work"
        ? workMinRef.current * 60
        : breakMinRef.current * 60;
    setRemainingSeconds(full);
  }, [clearEndAt]);

  /**
   * 仅在「工作/休息分钟数」变化且未运行时，把剩余时间对齐到当前阶段的满时长。
   * 用 isRunningRef 避免把 isRunning 放进依赖导致「暂停时误重置」。
   */
  useEffect(() => {
    if (isRunningRef.current) return;
    setRemainingSeconds(
      phaseRef.current === "work"
        ? workMinutes * 60
        : breakMinutes * 60,
    );
  }, [workMinutes, breakMinutes]);

  return {
    phase,
    remainingSeconds,
    isRunning,
    start,
    pause,
    reset,
  };
}
