/** 与设计稿 dateText() 一致：刚刚 / N 分钟前 / N 小时前 / M 月 D 日 HH:MM */
export function timeAgo(iso: string): { text: string; iso: string; title: string } {
  const t = new Date(iso).getTime();
  const now = Date.now();
  const minutes = Math.floor((now - t) / 60000);
  const d = new Date(t);
  const pad = (n: number) => String(n).padStart(2, "0");
  const text =
    minutes < 1
      ? "刚刚"
      : minutes < 60
        ? `${minutes} 分钟前`
        : minutes < 1440
          ? `${Math.floor(minutes / 60)} 小时前`
          : `${d.getMonth() + 1} 月 ${d.getDate()} 日 ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  return { text, iso: d.toISOString(), title: d.toLocaleString("zh-CN") };
}
