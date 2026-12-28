import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/toast";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const socialImage = "https://ednotsheeran.github.io/playroom/brand/playroom-cover.svg";

export const metadata: Metadata = {
  title: {
    default: "PLAYROOM — Your Personal Arcade",
    template: "%s | PLAYROOM",
  },
  description:
    "A personal arcade for discovering, collecting, and playing independent games.",
  applicationName: "PLAYROOM",
  authors: [{ name: "EDnotSheeran", url: "https://github.com/EDnotSheeran" }],
  creator: "EDnotSheeran",
  openGraph: {
    type: "website",
    siteName: "PLAYROOM",
    title: "PLAYROOM — Your Personal Arcade",
    description:
      "A personal arcade for discovering, collecting, and playing independent games.",
    images: [{ url: socialImage, width: 1200, height: 630, alt: "PLAYROOM — Your Personal Arcade" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "PLAYROOM — Your Personal Arcade",
    description:
      "A personal arcade for discovering, collecting, and playing independent games.",
    images: [socialImage],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`dark ${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full">
        <TooltipProvider>
          <Toaster>{children}</Toaster>
        </TooltipProvider>
      </body>
    </html>
  );
}
