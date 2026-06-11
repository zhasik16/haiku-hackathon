import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AppProvider } from "@/lib/store";

export const metadata: Metadata = {
  title: "GroupBuy — Коллективные покупки",
  description: "Платформа коллективных покупок с глобальных маркетплейсов",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#6d28d9",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body>
        <AppProvider>
          <div className="min-h-screen max-w-md mx-auto relative">
            {children}
          </div>
        </AppProvider>
      </body>
    </html>
  );
}
