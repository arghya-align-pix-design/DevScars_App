import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "devScars — Your Personal Error Field Guide",
  description:
    "A developer's journal for tracking errors encountered and lessons learned. Powered by GitHub as a data store.",
  keywords: ["developer", "errors", "debugging", "journal", "devscars"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${inter.variable} antialiased font-sans bg-zinc-950 text-zinc-100`}
      >
        {children}
      </body>
    </html>
  );
}
