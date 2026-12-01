import type { Metadata } from "next";
import { JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  weight: ["400", "500", "600", "700", "800"],
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Agent Master — Life, Career & Wealth OS",
  description: "Multi-Agent Swarm Dashboard for Health Telemetry, Job Funnel, Vibecoding, and Quantitative Wealth.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${plusJakarta.variable} ${jetbrainsMono.variable} dark`}>
      <body className="min-h-screen bg-[#0C0E11] text-slate-100 font-sans antialiased selection:bg-[#D2FC00]/20 selection:text-[#D2FC00]">
        {children}
      </body>
    </html>
  );
}
