import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "Mükelleflerim - Mali Müşavir ve Mükellef Yönetim Sistemi",
  description:
    "Mali müşavirler için mükellef yönetimi, bildirim gönderme ve dosya paylaşım platformu",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr">
      <body className={`${inter.variable} font-sans antialiased bg-slate-50`}>{children}</body>
    </html>
  );
}
