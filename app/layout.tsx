import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CAT CPNS 2026 — Simulasi Tryout SKD & SKB Berbasis AI",
  description:
    "Simulasi Tryout CAT BKN CPNS 2026 (TWK, TIU, TKP, dan SKB) dengan Gemini AI, prediksi kelolosan, dan analitik tren nilai.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className="h-full antialiased">
      <body className="min-h-full flex flex-col font-sans">{children}</body>
    </html>
  );
}
