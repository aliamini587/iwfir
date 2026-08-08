import type { Metadata } from "next";
import { Geist, Geist_Mono, Vazirmatn } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { NavigationSync } from "@/components/shared/NavigationSync";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const vazirmatn = Vazirmatn({
  variable: "--font-vazirmatn",
  subsets: ["arabic", "latin"],
});

export const metadata: Metadata = {
  title: "پلتفرم هوشمند فدراسیون کشتی جمهوری اسلامی ایران",
  description:
    "شبیه‌ساز کامل یک پلتفرم هوش حرکتی تخصصی کشتی برای فدراسیون کشتی ایران — تحلیل فن، مدیریت وزن، تحلیل مسابقه و دستیار هوشمند.",
  keywords: [
    "کشتی",
    "پلتفرم هوشمند فدراسیون کشتی",
    "هوش مصنوعی کشتی",
    "فدراسیون کشتی",
    "تحلیل مسابقه",
    "مدیریت وزن کشتی",
  ],
  authors: [{ name: "فدراسیون کشتی جمهوری اسلامی ایران" }],
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
    apple: "/favicon.svg",
  },
  openGraph: {
    title: "پلتفرم هوشمند فدراسیون کشتی جمهوری اسلامی ایران",
    description: "شبیه‌ساز کامل یک پلتفرم هوش حرکتی تخصصی کشتی برای فدراسیون کشتی ایران.",
    siteName: "پلتفرم هوشمند فدراسیون کشتی جمهوری اسلامی ایران",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fa" dir="rtl" className="dark" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${vazirmatn.variable} font-[family-name:var(--font-vazirmatn)] antialiased bg-background text-foreground`}
      >
        <NavigationSync />
        {children}
        <Toaster />
      </body>
    </html>
  );
}
