import type { Metadata } from "next";
import Link from "next/link";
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

export const metadata: Metadata = {
  title: "Snapapp",
  description: "A temporary social app with 24-hour expiring posts.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/85 backdrop-blur">
          <div className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between px-4 sm:px-6">
            <Link href="/" className="text-base font-semibold tracking-tight text-slate-900">
              Snapapp
            </Link>
            <nav className="flex items-center gap-2 text-sm">
              <Link href="/feed" className="rounded-lg px-3 py-1.5 text-slate-700 hover:bg-slate-100">
                Feed
              </Link>
              <Link href="/new-post" className="rounded-lg px-3 py-1.5 text-slate-700 hover:bg-slate-100">
                New Post
              </Link>
              <Link href="/friends" className="rounded-lg px-3 py-1.5 text-slate-700 hover:bg-slate-100">
                Friends
              </Link>
              <Link href="/profile" className="rounded-lg px-3 py-1.5 text-slate-700 hover:bg-slate-100">
                Profile
              </Link>
            </nav>
          </div>
        </header>
        {children}
      </body>
    </html>
  );
}
