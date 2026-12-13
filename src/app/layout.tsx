import React from "react";
import type { Metadata, Viewport } from "next";
import { Inter, Hind_Siliguri, Galada } from "next/font/google";
import "./globals.css";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import GlobalUI from "@/components/layout/GlobalUI";
import MobileBottomNav from "@/components/layout/MobileBottomNav";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const hind = Hind_Siliguri({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-hind",
  display: "swap",
});

const galada = Galada({
  subsets: ["bengali", "latin"],
  weight: "400",
  variable: "--font-galada",
  display: "swap",
});

export const metadata: Metadata = {
  title:
    "সহযোগী - দেশের সবচেয়ে বড় স্মার্ট সেবা প্লাটফর্ম | Sohojogi",
  description:
    "দেশের সবচেয়ে বড় স্মার্ট সেবা প্লাটফর্ম - ডাক্তার অ্যাপয়েন্টমেন্ট, লাইভ সিরিয়াল, ব্লাড ডোনার, কেয়ারগিভার, হোম প্যাথলজি ও নাগরিক সেবা।",
  icons: {
    icon: "/assets/images/logo.jpg",
    apple: "/assets/images/logo.jpg",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: "#14532D",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="bn" className={`${inter.variable} ${hind.variable} ${galada.variable}`}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://cdnjs.cloudflare.com" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://cdn.jsdelivr.net" crossOrigin="anonymous" />
        <link rel="icon" href="/assets/images/logo.jpg" />
        <link rel="manifest" href="/manifest.json" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="সহযোগী" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Rounded:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200"
        />
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css"
        />
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css"
        />
      </head>
      <body className="bg-white font-sans text-slate-900 antialiased">
        <React.Suspense
          fallback={
            <div className="border-b bg-white px-4 py-3">
              <div className="mx-auto flex max-w-[1320px] items-center justify-between">
                <div className="skeleton h-9 w-36 rounded-lg" />
                <div className="flex items-center gap-2">
                  <div className="skeleton hidden h-9 w-24 rounded-lg sm:block" />
                  <div className="skeleton h-9 w-24 rounded-lg" />
                  <div className="skeleton h-9 w-9 rounded-lg lg:hidden" />
                </div>
              </div>
            </div>
          }
        >
          <Header />
        </React.Suspense>
        <div className="app-bottom-pad">
          <main>{children}</main>
          <React.Suspense fallback={null}>
            <Footer />
          </React.Suspense>
        </div>
        <React.Suspense fallback={null}>
          <GlobalUI />
        </React.Suspense>
        <React.Suspense fallback={null}>
          <MobileBottomNav />
        </React.Suspense>
      </body>
    </html>
  );
}
