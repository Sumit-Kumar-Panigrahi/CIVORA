import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import { Inter, Manrope } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Civora — Intelligent Campus Operations Platform",
    template: "%s | Civora",
  },
  description:
    "A smarter way to manage, maintain and optimise your campus. Unified campus infrastructure, maintenance, assets, facility utilisation, and AI operations.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider>
      <html
        lang="en"
        className={`${inter.variable} ${manrope.variable} h-full antialiased`}
      >
        <body className="min-h-full flex flex-col bg-[#F8FAF8] text-[#17231F]">
          {children}
        </body>
      </html>
    </ClerkProvider>
  );
}
