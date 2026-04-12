/**
 * Root layout module: global fonts, CSS, and HTML document wrapper for the Weyland ECS app.
 */
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

/** Default Next.js metadata (title and description) for all routes. */
export const metadata: Metadata = {
  title: "Weyland ECS",
  description: "Weyland Yutani Employee Claims System",
};

/**
 * Root layout wrapping every page with font variables and base body styles.
 *
 * @param root0 - Layout props.
 * @param root0.children - Nested route segments and page content.
 */
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
