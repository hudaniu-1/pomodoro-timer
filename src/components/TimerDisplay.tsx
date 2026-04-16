import type { PomodoroPhase } from "../hooks/usePomodoroTimer";

function formatTime(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

const phaseLabels: Record<PomodoroPhase, string> = {
  work: "专注中",
  break: "休息中",
};

export interface TimerDisplayProps {
  phase: PomodoroPhase;
  remainingSeconds: number;
}

/** 大号倒计时与阶段标签 */
export function TimerDisplay({ phase, remainingSeconds }: TimerDisplayProps) {
  return (
    <div className="motion-safe:animate-fadeIn flex flex-col items-center gap-3 text-center">
      <p
        className="text-sm font-medium uppercase tracking-[0.2em] text-muted"
        aria-live="polite"
      >
        {phaseLabels[phase]}
      </p>
      <p
        className="bg-gradient-to-br from-red-400 via-orange-400 to-amber-300 bg-clip-text font-mono text-6xl font-semibold tabular-nums text-transparent sm:text-7xl md:text-8xl"
        aria-label={`剩余 ${formatTime(remainingSeconds)}`}
      >
        {formatTime(remainingSeconds)}
      </p>
    </div>
  );
}
