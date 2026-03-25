import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SocialConnect - Connect and Share",
  description: "A social media platform built with Next.js",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
