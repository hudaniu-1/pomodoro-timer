/** 与 `public/chime.wav` 对应；倒计时阶段结束时播放 */

const CHIME_URL = `${import.meta.env.BASE_URL}chime.wav`;

let chimeEl: HTMLAudioElement | null = null;

function getChimeAudio(): HTMLAudioElement {
  if (!chimeEl) {
    chimeEl = new Audio(CHIME_URL);
    chimeEl.preload = "auto";
    chimeEl.volume = 0.55;
  }
  return chimeEl;
}

/** 播放一次提示音（若浏览器因自动播放策略拒绝则静默失败） */
export function playCountdownChime(): void {
  try {
    const a = getChimeAudio();
    a.currentTime = 0;
    void a.play().catch(() => {
      /* 未与页面产生交互前可能被拦截 */
    });
  } catch {
    /* 极端环境无 Audio */
  }
}
