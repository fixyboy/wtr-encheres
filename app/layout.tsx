import type { Metadata } from "next";
import "./globals.css";
import { Poppins } from "next/font/google";
import "react-toastify/dist/ReactToastify.css";
import { AppToasts } from "@/components/app-toasts";
import { cn } from "@/lib/utils";
import { KickedListener } from "@/components/admin/kicked-listener";
import { Notifications } from "@/components/notifications/notifications";
import Header from "@/components/header";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-app",
});

export const metadata: Metadata = {
  title: "Enchères en direct",
  description: "Projet final Web Temps Réel (ESGI 2026-2027)",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr" className={cn("font-sans", poppins.variable)}>
      <body>
        <Header />

        {children}
        <Notifications />
        <KickedListener />
        <AppToasts />
      </body>
    </html>
  );
}
