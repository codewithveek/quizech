import type { Metadata } from "next";
import { Instrument_Sans, Space_Grotesk, Fauna_One } from "next/font/google";
import "swiper/css/bundle";
import "./globals.css";

const bodyFont = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-body",
});

const displayFont = Fauna_One({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-display",
});

export const metadata: Metadata = {
  title: "QuizSpin",
  description:
    "QuizSpin is a pressure-first trivia floor with fast rounds, leaderboard stakes, and guest-first play.",
};

interface RootLayoutProps {
  children: React.ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${bodyFont.variable} ${displayFont.variable} bg-background text-foreground`}
      >
        {children}
      </body>
    </html>
  );
}
