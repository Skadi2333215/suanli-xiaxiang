import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./od-layout.css";
import "./design.css";
import "./pages.css";

export const metadata: Metadata = {
  title: "算力下乡 · 赛博扶贫",
  description:
    "算力下乡 · 赛博扶贫 —— 把闲着的算力、时间和经验，用在真实的开发问题上。这里是「算力下乡」的官方网站与线上求助墙。",
  icons: { icon: "/images/logo.svg" },
};

export const viewport: Viewport = {
  themeColor: "#effbf5",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
