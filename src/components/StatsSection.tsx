export interface StatsSectionProps {
  totalCompleted: number;
  todayCount: number;
  weekCount: number;
}

/** 展示累计、今日、本周完成番茄数 */
export function StatsSection({
  totalCompleted,
  todayCount,
  weekCount,
}: StatsSectionProps) {
  return (
    <section
      className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 shadow-xl shadow-black/20 backdrop-blur-sm"
      aria-labelledby="stats-heading"
    >
      <h2 id="stats-heading" className="mb-4 text-center text-lg font-semibold">
        统计
      </h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-white/5 bg-black/20 px-4 py-3 text-center">
          <p className="text-3xl font-bold tabular-nums text-transparent bg-gradient-to-r from-red-400 to-orange-400 bg-clip-text">
            {totalCompleted}
          </p>
          <p className="mt-1 text-sm text-muted">累计完成</p>
        </div>
        <div className="rounded-xl border border-white/5 bg-black/20 px-4 py-3 text-center">
          <p className="text-3xl font-bold tabular-nums text-foreground">
            {todayCount}
          </p>
          <p className="mt-1 text-sm text-muted">今日完成</p>
        </div>
        <div className="rounded-xl border border-white/5 bg-black/20 px-4 py-3 text-center">
          <p className="text-3xl font-bold tabular-nums text-foreground">
            {weekCount}
          </p>
          <p className="mt-1 text-sm text-muted">本周完成</p>
        </div>
      </div>
    </section>
  );
}
