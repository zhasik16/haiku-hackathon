"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/lib/store";
import { INTERESTS } from "@/lib/data";
import { formatPrice } from "@/lib/utils";
import SimBadge from "@/components/SimBadge";
import BottomNav from "@/components/BottomNav";

const ICON_MAP: Record<string, string> = {
  electronics: "⚡", fashion: "👗", home: "🏠", sports: "⚽",
  beauty: "✨", books: "📚", toys: "🧸", food: "🍎",
  automotive: "🚗", gaming: "🎮", health: "💊", travel: "✈️",
};

export default function ProfilePage() {
  const { user, joinedGroups, logout } = useApp();
  const router = useRouter();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  if (!user) {
    router.replace("/register");
    return null;
  }

  const userInterests = INTERESTS.filter((i) => user.interests?.includes(i.id));

  const handleLogout = () => {
    logout();
    router.replace("/register");
  };

  const SETTINGS = [
    { label: "Уведомления", sub: "Push и email", icon: "🔔", action: () => {} },
    { label: "Язык и регион", sub: "Русский · Казахстан", icon: "🌍", action: () => {} },
    { label: "Способы оплаты", sub: "Kaspi, Visa", icon: "💳", action: () => {} },
    { label: "Конфиденциальность", sub: "Данные и безопасность", icon: "🔒", action: () => {} },
    { label: "Помощь и поддержка", sub: "FAQ, чат с оператором", icon: "💬", action: () => {} },
    { label: "О приложении", sub: "GroupBuy v1.0", icon: "ℹ️", action: () => {} },
  ];

  return (
    <div className="min-h-screen pb-24 bg-[#f5f3ff]">
      {/* Header hero */}
      <div className="bg-gradient-to-br from-violet-700 via-violet-600 to-indigo-700 px-5 pt-12 pb-8 relative overflow-hidden">
        <div className="absolute -right-10 -top-10 w-40 h-40 bg-white/10 rounded-full" />
        <div className="absolute -left-5 -bottom-8 w-28 h-28 bg-white/5 rounded-full" />

        <h1 className="text-lg font-black text-white relative z-10 mb-5">Профиль</h1>

        <div className="flex items-center gap-4 relative z-10">
          <div className="w-18 h-18 bg-white/20 backdrop-blur-sm rounded-3xl flex items-center justify-center w-20 h-20 border-2 border-white/30">
            <span className="text-2xl font-black text-white">{user.avatar}</span>
          </div>
          <div>
            <h2 className="text-xl font-black text-white">{user.name}</h2>
            <p className="text-violet-200 text-sm font-medium mt-0.5">{user.city} · {user.age} лет</p>
            {user.simVerified && (
              <div className="flex items-center gap-1.5 mt-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 pulse-dot inline-block" />
                <span className="text-xs text-emerald-300 font-semibold">SIM/eSIM подтверждён</span>
              </div>
            )}
          </div>
        </div>

        {/* Stats row */}
        <div className="flex gap-3 mt-5 relative z-10">
          {[
            { value: joinedGroups.length, label: "Группы" },
            { value: user.ordersCount ?? 0, label: "Заказы" },
            { value: userInterests.length, label: "Интересы" },
          ].map((stat) => (
            <div key={stat.label} className="flex-1 bg-white/15 backdrop-blur-sm rounded-2xl py-3 text-center">
              <p className="text-xl font-black text-white">{stat.value}</p>
              <p className="text-violet-200 text-xs mt-0.5">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="px-4 py-5 space-y-4">
        {/* SIM verification */}
        <SimBadge />

        {/* Interests */}
        <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-black text-gray-900">Мои интересы</h3>
            <button
              onClick={() => router.push("/interests")}
              className="text-xs font-bold text-violet-600 bg-violet-50 px-3 py-1.5 rounded-full"
            >
              Изменить
            </button>
          </div>
          {userInterests.length === 0 ? (
            <p className="text-sm text-gray-400">Интересы не выбраны</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {userInterests.map((i) => (
                <span
                  key={i.id}
                  className="flex items-center gap-1.5 bg-violet-50 border border-violet-100 text-violet-700 text-xs font-bold px-3 py-1.5 rounded-full"
                >
                  <span>{ICON_MAP[i.id] ?? "◆"}</span>
                  {i.labelRu}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Personal info */}
        <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100">
          <h3 className="text-sm font-black text-gray-900 mb-3">Данные</h3>
          <div className="space-y-0">
            {[
              { label: "Город", value: user.city || "—", icon: "📍" },
              { label: "Возраст", value: `${user.age} лет`, icon: "🎂" },
              { label: "Бюджет/мес", value: user.budget ? user.budget + " ₸" : "—", icon: "💰" },
              { label: "Телефон", value: user.phone || "—", icon: "📱" },
            ].map((row, i, arr) => (
              <div
                key={row.label}
                className={`flex items-center justify-between py-3 ${i < arr.length - 1 ? "border-b border-gray-50" : ""}`}
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-base w-6 text-center">{row.icon}</span>
                  <span className="text-sm text-gray-500 font-medium">{row.label}</span>
                </div>
                <span className="text-sm font-bold text-gray-900">{row.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Settings */}
        <div className="bg-white rounded-3xl overflow-hidden shadow-sm border border-gray-100">
          <p className="px-5 pt-4 pb-2 text-xs font-black text-gray-400 uppercase tracking-widest">Настройки</p>
          {SETTINGS.map((item, i) => (
            <button
              key={item.label}
              onClick={item.action}
              className={`w-full flex items-center gap-3 px-5 py-3.5 hover:bg-gray-50 active:bg-gray-100 transition-colors text-left ${
                i < SETTINGS.length - 1 ? "border-b border-gray-50" : ""
              }`}
            >
              <span className="text-base w-6 text-center flex-shrink-0">{item.icon}</span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-800">{item.label}</p>
                <p className="text-xs text-gray-400 mt-0.5">{item.sub}</p>
              </div>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" className="text-gray-300 flex-shrink-0">
                <path d="M9 18l6-6-6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
          ))}
        </div>

        {/* Logout */}
        {!showLogoutConfirm ? (
          <button
            onClick={() => setShowLogoutConfirm(true)}
            className="w-full py-4 rounded-2xl border-2 border-red-100 text-red-400 text-sm font-bold hover:bg-red-50 transition-colors"
          >
            Выйти из аккаунта
          </button>
        ) : (
          <div className="bg-red-50 border-2 border-red-100 rounded-2xl p-4 space-y-3">
            <p className="text-sm font-bold text-red-700 text-center">Вы уверены, что хотите выйти?</p>
            <div className="flex gap-2">
              <button
                onClick={() => setShowLogoutConfirm(false)}
                className="flex-1 py-3 bg-white border border-gray-200 rounded-xl text-sm font-bold text-gray-600"
              >
                Отмена
              </button>
              <button
                onClick={handleLogout}
                className="flex-1 py-3 bg-red-500 text-white rounded-xl text-sm font-bold shadow-md shadow-red-100"
              >
                Выйти
              </button>
            </div>
          </div>
        )}

        <p className="text-center text-xs text-gray-300 pb-2">GroupBuy v1.0 · Все права защищены</p>
      </div>

      <BottomNav />
    </div>
  );
}
