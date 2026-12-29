import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./od-layout.css";
import "./design.css";
import "./pages.css";

export const metadata: Metadata = {
  title: "算力公社",
  description: "算力公社是一个公益算力互助社区。登记开源项目的算力需求，或用闲置算力帮个忙。",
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
