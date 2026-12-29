import type { CSSProperties, ReactNode } from "react";

/** 设计稿 assets/icons.js 的 11 个线性图标（24×24 viewBox） */
const PATHS: Record<string, ReactNode> = {
  repo: (
    <>
      <path d="M6.5 3h12v14H6.5A2.5 2.5 0 0 0 4 19.5v-14A2.5 2.5 0 0 1 6.5 3Z" />
      <path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H9m7 0h3m-1-5v5M8 7v5m4 8v2" />
    </>
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  down: <path d="M12 4v16m-6-6 6 6 6-6" />,
  chevron: <path d="m6 9 6 6 6-6" />,
  back: <path d="M20 12H4m7-7-7 7 7 7" />,
  external: <path d="M6 18 18 6M7.5 6H18v10.5" />,
  comment: (
    <path d="M20.5 12c0 4.6-3.8 8-8.6 8a10 10 0 0 1-4.3-1L3 20.5l1.5-4.3A7.9 7.9 0 0 1 3 11.8C3 7.4 6.9 4 11.9 4s8.6 3.4 8.6 8Z" />
  ),
  check: <path d="m5 12 4 4L19 6" />,
  x: <path d="m6 6 12 12M6 18 18 6" />,
  exit: <path d="M10 4H4v16h6m5-13 5 5-5 5m-6-5h11" />,
  issue: (
    <>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="1.5" fill="currentColor" />
    </>
  ),
  arrow: <path d="M4 12h16m-7-7 7 7-7 7" />,
  // GitHub Star（实心五角星）：首页「求 Star」入口用
  star: (
    <path
      d="m12 2.8 2.82 5.72 6.31.92-4.57 4.45 1.08 6.29L12 17.2l-5.64 2.98 1.08-6.29L2.87 9.44l6.31-.92L12 2.8Z"
      fill="currentColor"
      stroke="none"
    />
  ),
};

export function Icon({ name, size = 18 }: { name: keyof typeof PATHS | string; size?: number }) {
  const style = { "--od-icon-size": `${size}px` } as CSSProperties;
  return (
    <svg
      className="od-icon"
      style={style}
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {PATHS[name] ?? null}
    </svg>
  );
}

/* ── 像素头像（设计稿 assets/icons.js 的 portraits，16×16） ──────────────── */

const PALETTE: Record<string, string> = { a: "", k: "#203439", w: "#fffdf5", p: "#ff999b", o: "#ffb341" };

interface Portrait {
  bg: string;
  main: string;
  rows: string[];
}

const PORTRAITS: Portrait[] = [
  { bg: "#ffe3bc", main: "#f49a3d", rows: ["..kk........kk..", "..kak......kak..", "..kaakkkkkkaak..", "..kaaaaaaaa aak..", "..kaaaawwaaaak..", ".kaakawwwwakaak.", ".kaakwwkkwwkaak.", ".kppwwwkkwwwppk.", "..kwwwwwwwwwwk..", "...kwwwwwwwwk...", "....kkwwwwkk....", "....kaaaa aak...."] },
  { bg: "#c6e0ff", main: "#425880", rows: [".....kkkkkk.....", "...kk aaaaaakk...", "..kaaa aa aaaak..", "..kaawwaawwaak..", ".kaawwwwwwwwaak.", ".kawwkwwwwkwwak.", ".kawwkwoowkwwak.", ".kawwwwooowwwak.", ".kaawwwwwwwwaak.", "..kaaawwwwaaak..", "..kkaaaaaaaakk..", "....oooooooo...."] },
  { bg: "#d7f4cf", main: "#80c958", rows: ["...kkk....kkk...", "..kwwwk..kwwwk..", "..kwkwkkkkwkwk..", "..kwwwkaa kwwwk..", ".kaaaaaaaaaaaak.", "kaaaaaaaaaaaaaak", "kappkaaaaaakppak", "kaaaakkkkkkaaaak", ".kaaawwwwwwaaak.", "..kkwwwwwwwwkk..", "...kawwwwwwak...", "...kaakkkkaak..."] },
  { bg: "#e5dbff", main: "#9273eb", rows: ["...k........k...", "....k......k....", "...kkkkkkkkkk...", "..kaaaaaaaa aak..", ".kaaaaaaaaaaaak.", ".kaawwwaawwwaak.", "kkaawkwaawkwaakk", "kkaawwwaawwwaakk", "kkkaaaaaaaaaakkk", "k.kkaakkkkaakk.k", "....kk....kk....", "...kk......kk..."] },
  { bg: "#ffe1ed", main: "#f479a4", rows: ["....kk....kk....", "...kwwk..kwwk...", "...kwpk..kpwk...", "...kwpk..kpwk...", "..kwwwkkkkwwwk..", ".kwwwwwwwwwwwwk.", ".kwwwkwwwwkwwwk.", ".kwwwkwwwwkwwwk.", ".kwppwwkkwwppwk.", "..kwwwwwwwwwwk..", "...kkwwwwwwkk...", "....kaaaaaak...."] },
  { bg: "#c2efe9", main: "#168f96", rows: [".......kk.......", ".......kk.......", "...kkkkkkkkkk...", "..kwwwwwwwwwwk..", "kkaaaaaaaaaaaakk", "kkaakkkkkkkkaakk", "kkaakwwkkwwkaakk", "kkaakwwkkwwkaakk", "..ka kkkkkkkkak..", "..kwwwwwwwwwwk..", "...kkkwwwwkkk...", "....kaaaaaak...."] },
  { bg: "#ffe5ae", main: "#ec6238", rows: [".....kkkkkk.....", "...kkaaaaaakk...", "..kaaww aaaaaak..", ".k aawwaaaaaaaak.", "k aaaaaaawwwaaaak", "kaawwaaawwwaaaak", "k aawwaaaaaaaaaak", ".kkkkkkkkkkkkkk.", "...kwwwwwwwwk...", "...kwkwwwwkwk...", "...kwwwwwwwwk...", "....kkkkkkkk...."] },
  { bg: "#c9e4ff", main: "#4577d6", rows: [".......kk.......", "......kaak......", ".....kaaaak.....", "....kaaaaaak....", "...kaaaaaaaak...", "..kaaawwaaaaak..", ".kaaaaaaaa aaaak.", ".kaakaaaaaakaak.", ".kaakaak kaakaak.", ".kappaaaaaappak.", "..kaaaaaaa aaak..", "...kkkkkkkkkk..."] },
  { bg: "#fbddc5", main: "#664c40", rows: ["..kkk......kkk..", ".kaaakkkkkkaaak.", ".kaaaaaaaaaaaak.", "..kaaaaaaaaaak..", "..kaaaaaaaaaak..", ".kaaakaaaakaaak.", ".kaaakwwwwkaaak.", ".kappwwkkwwppak.", ".kaaawwkkwwaaak.", "..kaaawwwwaaak..", "...kkaaaaaakk...", "...kaaaaaaaak..."] },
];

const AVATAR_NAMES = ["linyan", "tua", "zhaoyu", "chenmx", "xiaobei", "rustacean", "kumo", "wuyue", "mumu"];

/** 设计稿里的像素头像：已知示例用户（linyan/tua/…）用专属像素脸，其他用 GitHub 头像或默认脸 */
export function Avatar({ login, image, size = 28 }: { login: string; image?: string | null; size?: number }) {
  const idx = AVATAR_NAMES.indexOf(login);
  if (idx < 0 && image) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img className="avatar" src={image} alt="" width={size} height={size} style={{ objectFit: "cover" }} />;
  }
  const p = PORTRAITS[idx < 0 ? 5 : idx];
  const cells: ReactNode[] = [<rect key="bg" width="16" height="16" fill={p.bg} />];
  p.rows.forEach((row, y) => {
    [...row.replace(/ /g, "")].forEach((c, x) => {
      const colors: Record<string, string> = { a: p.main, k: "#203439", w: "#fffdf5", p: "#ff999b", o: "#ffb341" };
      if (colors[c]) {
        cells.push(<path key={`${x}-${y}`} fill={colors[c]} d={`M${x} ${y + 2}h1v1h-1z`} />);
      }
    });
  });
  return (
    <svg className="avatar" aria-hidden="true" width={size} height={size} viewBox="0 0 16 16" shapeRendering="crispEdges">
      {cells}
    </svg>
  );
}
