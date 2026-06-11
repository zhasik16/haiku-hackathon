"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useApp } from "@/lib/store";

const NAV = [
  {
    href: "/feed",
    label: "Лента",
    icon: (active: boolean) => (
      <svg width="22" height="22" fill="none" viewBox="0 0 24 24">
        <path
          d="M3 12L12 4l9 8v8a1 1 0 01-1 1h-5v-5h-6v5H4a1 1 0 01-1-1v-8z"
          stroke="currentColor"
          strokeWidth={active ? 2.2 : 1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill={active ? "currentColor" : "none"}
          fillOpacity={active ? 0.12 : 0}
        />
      </svg>
    ),
  },
  {
    href: "/group-buy",
    label: "Группы",
    icon: (active: boolean) => (
      <svg width="22" height="22" fill="none" viewBox="0 0 24 24">
        <circle cx="9" cy="7" r="3" stroke="currentColor" strokeWidth={active ? 2.2 : 1.8} fill={active ? "currentColor" : "none"} fillOpacity={active ? 0.12 : 0}/>
        <circle cx="16" cy="8" r="2.5" stroke="currentColor" strokeWidth={active ? 2.2 : 1.8} fill="none"/>
        <path d="M3 19c0-3.314 2.686-5 6-5s6 1.686 6 5" stroke="currentColor" strokeWidth={active ? 2.2 : 1.8} strokeLinecap="round"/>
        <path d="M16 13c2 0 4 1 4 4" stroke="currentColor" strokeWidth={active ? 2.2 : 1.8} strokeLinecap="round"/>
      </svg>
    ),
  },
  {
    href: "/profile",
    label: "Профиль",
    icon: (active: boolean) => (
      <svg width="22" height="22" fill="none" viewBox="0 0 24 24">
        <circle cx="12" cy="7" r="4" stroke="currentColor" strokeWidth={active ? 2.2 : 1.8} fill={active ? "currentColor" : "none"} fillOpacity={active ? 0.12 : 0}/>
        <path d="M4 20c0-4 3.582-6 8-6s8 2 8 6" stroke="currentColor" strokeWidth={active ? 2.2 : 1.8} strokeLinecap="round"/>
      </svg>
    ),
  },
];

export default function BottomNav() {
  const pathname = usePathname();
  const { notifications } = useApp();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 max-w-md mx-auto">
      <div className="bg-white/90 backdrop-blur-md border-t border-gray-100 px-2 pb-safe">
        <div className="flex items-center justify-around h-16">
          {NAV.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
            const showBadge = item.href === "/group-buy" && notifications > 0;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative flex flex-col items-center gap-0.5 py-2 px-6 rounded-2xl transition-all duration-200 ${
                  isActive ? "text-violet-600" : "text-gray-400 hover:text-gray-500"
                }`}
              >
                {showBadge && (
                  <span className="absolute top-1.5 right-3.5 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                    {notifications}
                  </span>
                )}
                {item.icon(isActive)}
                <span className={`text-[10px] font-semibold tracking-tight ${isActive ? "text-violet-600" : "text-gray-400"}`}>
                  {item.label}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
