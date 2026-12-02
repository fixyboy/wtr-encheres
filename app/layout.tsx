import type { Metadata } from "next";
import "./globals.css";
import { Geist } from "next/font/google";
import { cn } from "@/lib/utils";
import { KickedListener } from "@/components/admin/kicked-listener";
import { Notifications } from "@/components/notifications/notifications";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

export const metadata: Metadata = {
  title: "Enchères en direct",
  description: "Projet final Web Temps Réel (ESGI 2026-2027)",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr" className={cn("font-sans", geist.variable)}>
      <body>
        {children}
        <Notifications />
        <KickedListener />
      </body>
    </html>
  );
}
