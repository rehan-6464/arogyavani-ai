import type { Metadata } from "next";
import { DM_Sans, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-dm-sans" });
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta" });

export const metadata: Metadata = {
  title: "ArogyaVani — South India AI Health Voicebot",
  description: "Real Gemini Vision Prescription Explainer, Natural Indian Voicebot & South India Govt Health Schemes"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${dmSans.variable} ${jakarta.variable}`}>
      <body className="font-sans min-h-screen bg-[#090C0B] text-zinc-100">{children}</body>
    </html>
  );
}
