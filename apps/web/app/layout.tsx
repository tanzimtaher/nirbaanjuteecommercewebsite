import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import Navigation from "@/components/Navigation";
import { CartProvider } from "@/lib/cart-context";
import SessionProvider from "@/components/SessionProvider";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
});

export const metadata: Metadata = {
  title: "Nirbaan Jute - Sustainable Jute Products",
  description: "Freedom through sustainable jute products. Share dividends with artisans. Shop eco-friendly jute bags, baskets, and home decor.",
  keywords: "jute, sustainable, eco-friendly, bags, baskets, Bangladesh, artisans",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable}`}>
        <SessionProvider>
          <CartProvider>
            <Navigation />
            {children}
          </CartProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
