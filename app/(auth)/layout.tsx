"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const registering = pathname === "/register";

  return (
    <main className="flex min-h-[calc(100dvh-76px)] items-center justify-center bg-[#F3F4F6] px-4 py-8 text-[#0A0A0A] sm:px-6 sm:py-10">
      <div className="grid w-full max-w-[1080px] overflow-hidden rounded-lg border border-[#E6E7E3] bg-white shadow-[0_2px_8px_rgba(0,0,0,0.10)] lg:grid-cols-[1.05fr_1fr]">
        <div className="flex items-center justify-center border-b border-[#E6E7E3] bg-[#F1F3E9] px-4 py-3 lg:border-b-0 lg:border-r lg:px-3 lg:py-12">
          <div className="relative h-32 w-full max-w-xs sm:h-40 lg:h-full lg:min-h-[480px] lg:max-w-none">
            <Image
              src="/illustrations/connexion.png"
              alt=""
              fill
              sizes="(min-width: 1024px) 540px, 320px"
              priority
              className={`scale-125 object-contain transition-opacity duration-300 motion-reduce:transition-none ${registering ? "opacity-0" : "opacity-100"}`}
            />
            <Image
              src="/illustrations/inscription.png"
              alt=""
              fill
              sizes="(min-width: 1024px) 540px, 320px"
              priority
              className={`scale-125 object-contain transition-opacity duration-300 motion-reduce:transition-none ${registering ? "opacity-100" : "opacity-0"}`}
            />
          </div>
        </div>
        <div className="relative w-full max-w-[480px] self-center justify-self-center px-5 py-7 sm:px-7 sm:py-9 lg:px-8 lg:py-10">
          <nav
            aria-label="Accès au compte"
            className="relative mx-auto mb-7 grid w-full max-w-[360px] grid-cols-2 rounded-md border border-[#E4E6DD] bg-[#F1F2ED] p-1"
          >
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute bottom-1 left-1 top-1 w-[calc(50%_-_4px)] rounded bg-[#D7F321] transition-transform duration-300 ease-in-out motion-reduce:transition-none ${registering ? "translate-x-full" : "translate-x-0"}`}
            />
            <Link
              href="/login"
              scroll={false}
              aria-current={!registering ? "page" : undefined}
              className={`relative rounded px-3 py-2.5 text-center text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 ${registering ? "text-gray-500 hover:text-black" : "text-black"}`}
            >
              Connexion
            </Link>
            <Link
              href="/register"
              scroll={false}
              aria-current={registering ? "page" : undefined}
              className={`relative rounded px-3 py-2.5 text-center text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 ${registering ? "text-black" : "text-gray-500 hover:text-black"}`}
            >
              Inscription
            </Link>
          </nav>
          <div className="overflow-hidden">
            <div
              key={pathname}
              className={`flex min-h-[560px] flex-col ${registering ? "auth-enter-right" : "auth-enter-left"}`}
            >
              {children}
            </div>
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-0 right-0 h-40 overflow-hidden rounded-b-lg"
          >
            <Image
              src="/illustrations/bas-encheres.png"
              alt=""
              width={2172}
              height={724}
              sizes="(min-width: 1024px) 480px, 100vw"
              className="absolute bottom-0 h-auto w-full"
            />
          </div>
        </div>
      </div>
    </main>
  );
}
