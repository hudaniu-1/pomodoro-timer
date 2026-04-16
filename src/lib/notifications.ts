/** 封装浏览器 Notification，便于测试与降级 */

export type NotificationPermissionState = NotificationPermission | "unsupported";

export function getNotificationSupport(): boolean {
  return typeof window !== "undefined" && "Notification" in window;
}

export function getNotificationPermission(): NotificationPermissionState {
  if (!getNotificationSupport()) return "unsupported";
  return Notification.permission;
}

/** 请求通知权限（可在页面加载时调用；部分浏览器仍可能要求后续由用户手势触发才真正弹窗） */
export async function requestNotificationPermission(): Promise<NotificationPermissionState> {
  if (!getNotificationSupport()) return "unsupported";
  const p = await Notification.requestPermission();
  return p;
}

export const POMODORO_NOTIFICATION_TITLE = "番茄钟";
/** 专注阶段结束（进入休息） */
export const POMODORO_NOTIFICATION_BODY_WORK_END = "时间到了，该休息了！";
/** 休息阶段结束（进入下一轮专注） */
export const POMODORO_NOTIFICATION_BODY_BREAK_END = "时间到了，该工作了";

export function showPhaseNotification(title: string, body: string): void {
  if (!getNotificationSupport() || Notification.permission !== "granted") {
    return;
  }
  try {
    new Notification(title, { body, icon: "/vite.svg" });
  } catch {
    /* 部分环境禁止通知 */
  }
}

/** 倒计时自然结束（工作段或休息段走完）时发送系统通知 */
export function showCountdownFinishedNotification(
  completedPhase: "work" | "break",
): void {
  const body =
    completedPhase === "work"
      ? POMODORO_NOTIFICATION_BODY_WORK_END
      : POMODORO_NOTIFICATION_BODY_BREAK_END;
  showPhaseNotification(POMODORO_NOTIFICATION_TITLE, body);
}
