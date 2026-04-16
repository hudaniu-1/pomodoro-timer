import { GradientButton } from "./GradientButton";

export interface TimerControlsProps {
  isRunning: boolean;
  onStart: () => void;
  onPause: () => void;
  onReset: () => void;
}

/** 开始 / 暂停 / 重置 */
export function TimerControls({
  isRunning,
  onStart,
  onPause,
  onReset,
}: TimerControlsProps) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      {isRunning ? (
        <GradientButton variant="primary" onClick={onPause}>
          暂停
        </GradientButton>
      ) : (
        <GradientButton variant="primary" onClick={onStart}>
          开始
        </GradientButton>
      )}
      <GradientButton variant="secondary" onClick={onReset}>
        重置
      </GradientButton>
    </div>
  );
}
