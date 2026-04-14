import type { Metadata } from "next";
import { Manrope } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/Header";
import { BottomNav } from "@/components/BottomNav";
import { CartProvider } from "@/context/CartContext";
import TelegramProvider from "@/components/TelegramProvider";

const manrope = Manrope({
  subsets: ["latin", "cyrillic"],
  weight: ["200", "300", "400", "500", "600", "700", "800"],
  variable: "--font-manrope",
});

export const metadata: Metadata = {
  title: "Shef-Burger Shef-Burger",
  description: "Shef-Burger",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru" suppressHydrationWarning>
      <head>
        <script src="https://telegram.org/js/telegram-web-app.js" async></script>
      </head>
      <body className={manrope.className} suppressHydrationWarning>
        <CartProvider>
          <TelegramProvider>
            <Header />
            <main>{children}</main>
            <BottomNav />
          </TelegramProvider>
        </CartProvider>
      </body>
    </html>
  );
}
