import { GradientButton } from "./GradientButton";

export interface DurationSettingsProps {
  workMinutes: number;
  breakMinutes: number;
  onWorkChange: (value: number) => void;
  onBreakChange: (value: number) => void;
  disabled: boolean;
  onRequestNotify?: () => void;
  notifyLabel?: string;
}

const inputClass =
  "w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-foreground outline-none transition-colors focus-visible:border-orange-400/60 focus-visible:ring-2 focus-visible:ring-orange-500/30 disabled:cursor-not-allowed disabled:opacity-50";

/** 工作与休息时长（分钟）；运行中禁用，避免与当前剩余时间冲突 */
export function DurationSettings({
  workMinutes,
  breakMinutes,
  onWorkChange,
  onBreakChange,
  disabled,
  onRequestNotify,
  notifyLabel = "启用系统通知",
}: DurationSettingsProps) {
  return (
    <section
      className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 shadow-xl shadow-black/20 backdrop-blur-sm"
      aria-labelledby="duration-heading"
    >
      <h2 id="duration-heading" className="mb-4 text-lg font-semibold">
        时长设置
      </h2>
      <p className="mb-4 text-sm text-muted">
        计时进行中时无法修改，下一番茄会使用最新设置。
      </p>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-muted">工作（分钟）</span>
          <input
            type="number"
            min={1}
            max={120}
            value={workMinutes}
            disabled={disabled}
            className={inputClass}
            onChange={(e) => onWorkChange(Number(e.target.value))}
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-muted">休息（分钟）</span>
          <input
            type="number"
            min={1}
            max={120}
            value={breakMinutes}
            disabled={disabled}
            className={inputClass}
            onChange={(e) => onBreakChange(Number(e.target.value))}
          />
        </label>
      </div>
      {onRequestNotify ? (
        <div className="mt-4">
          <GradientButton
            variant="secondary"
            className="w-full sm:w-auto"
            onClick={onRequestNotify}
          >
            {notifyLabel}
          </GradientButton>
        </div>
      ) : null}
    </section>
  );
}
