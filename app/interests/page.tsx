"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/lib/store";
import { INTERESTS } from "@/lib/data";

const ICON_MAP: Record<string, string> = {
  electronics: "⚡", fashion: "👗", home: "🏠", sports: "⚽",
  beauty: "✨", books: "📚", toys: "🧸", food: "🍎",
  automotive: "🚗", gaming: "🎮", health: "💊", travel: "✈️",
};

export default function InterestsPage() {
  const router = useRouter();
  const { user, setUser } = useApp();
  const [selected, setSelected] = useState<string[]>(user?.interests ?? []);

  const toggle = (id: string) =>
    setSelected((p) => (p.includes(id) ? p.filter((i) => i !== id) : [...p, id]));

  const handleContinue = () => {
    if (user) setUser({ ...user, interests: selected });
    router.push("/feed");
  };

  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* Header */}
      <div className="bg-gradient-to-br from-violet-600 to-indigo-600 px-5 pt-14 pb-8">
        <button onClick={() => router.back()} className="flex items-center gap-1.5 text-violet-200 text-sm mb-5 hover:text-white transition-colors">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <path d="M19 12H5M5 12l7-7M5 12l7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Назад
        </button>
        <h1 className="text-2xl font-black text-white">Ваши интересы</h1>
        <p className="text-violet-200 text-sm mt-1.5">Выберите категории для персональной ленты</p>

        {selected.length > 0 && (
          <div className="mt-4 flex items-center gap-2 bg-white/15 backdrop-blur-sm rounded-2xl px-4 py-2.5 w-fit">
            <span className="text-white text-sm font-bold">{selected.length}</span>
            <span className="text-violet-200 text-sm">
              {selected.length === 1 ? "категория выбрана" : selected.length < 5 ? "категории выбраны" : "категорий выбрано"}
            </span>
          </div>
        )}
      </div>

      {/* Grid */}
      <div className="flex-1 px-4 py-6">
        <div className="grid grid-cols-3 gap-3">
          {INTERESTS.map((interest, i) => {
            const isSelected = selected.includes(interest.id);
            return (
              <button
                key={interest.id}
                onClick={() => toggle(interest.id)}
                className={`anim-fade-up flex flex-col items-center gap-2 py-4 px-2 rounded-3xl border-2 transition-all duration-200 active:scale-95 ${
                  isSelected
                    ? "bg-violet-600 border-violet-600 shadow-lg shadow-violet-200/60"
                    : "bg-white border-gray-100 hover:border-violet-200"
                }`}
                style={{ animationDelay: `${i * 40}ms` }}
              >
                <span className="text-2xl">{ICON_MAP[interest.id] ?? "◆"}</span>
                <span className={`text-xs font-bold text-center leading-tight ${isSelected ? "text-white" : "text-gray-600"}`}>
                  {interest.labelRu}
                </span>
                {isSelected && (
                  <div className="w-4 h-4 bg-white rounded-full flex items-center justify-center">
                    <svg width="8" height="8" viewBox="0 0 10 10" fill="none">
                      <path d="M1.5 5l2.5 2.5 4.5-4.5" stroke="#6d28d9" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* CTA */}
      <div className="px-5 pb-10 pt-2">
        <button
          onClick={handleContinue}
          disabled={selected.length === 0}
          className="w-full py-4 bg-violet-600 text-white rounded-2xl font-bold text-base shadow-lg shadow-violet-200 hover:bg-violet-700 active:scale-[0.98] transition-all disabled:opacity-40"
        >
          {selected.length === 0 ? "Выберите хотя бы одну категорию" : "Смотреть предложения →"}
        </button>
      </div>
    </div>
  );
}
