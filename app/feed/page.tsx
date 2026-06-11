"use client";
import { useState, useEffect, useCallback } from "react";
import { useApp } from "@/lib/store";
import { getProducts } from "@/lib/api/products";
import { INTERESTS } from "@/lib/data";
import { Product } from "@/types";
import ProductCard from "@/components/ProductCard";
import SimBadge from "@/components/SimBadge";
import Link from "next/link";

const CATEGORIES = [
  { id: "all", label: "Все" },
  ...INTERESTS.filter((i) =>
    ["electronics", "fashion", "home", "sports", "gaming"].includes(i.id)
  ).map((i) => ({ id: i.id, label: i.labelRu })),
];

export default function FeedPage() {
  const { user, notifications, markNotificationsRead } = useApp();
  const [activeCategory, setActiveCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [showSearch, setShowSearch] = useState(false);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getProducts({
        category: activeCategory,
        search: searchQuery || undefined,
        interests: user?.interests,
      });
      setProducts(res.data);
    } finally {
      setLoading(false);
    }
  }, [activeCategory, searchQuery, user?.interests]);

  useEffect(() => { loadProducts(); }, [loadProducts]);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Доброе утро" : hour < 18 ? "Добрый день" : "Добрый вечер";

  return (
    <div className="min-h-screen pb-24 bg-[#f5f3ff]">
      {/* Sticky header */}
      <div className="sticky top-0 z-40 bg-white shadow-sm shadow-gray-100">
        <div className="px-5 pt-12 pb-4">
          {/* Top row */}
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-xs text-gray-400 font-medium">{greeting},</p>
              <h1 className="text-xl font-black text-gray-900 leading-tight">
                {user?.name?.split(" ")[0] ?? "Гость"} 👋
              </h1>
            </div>
            <div className="flex items-center gap-2">
              {user?.simVerified && <SimBadge compact />}
              <button
                onClick={() => { setShowSearch((v) => !v); }}
                className="w-9 h-9 bg-gray-50 rounded-2xl flex items-center justify-center text-gray-500"
              >
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none">
                  <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2"/>
                  <path d="M20 20l-3-3" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                </svg>
              </button>
              <Link href="/profile">
                <div className="w-9 h-9 bg-violet-600 rounded-full flex items-center justify-center">
                  <span className="text-xs font-black text-white">{user?.avatar ?? "?"}</span>
                </div>
              </Link>
            </div>
          </div>

          {/* Search bar (expandable) */}
          {showSearch && (
            <div className="relative mb-3 anim-fade-up">
              <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" width="15" height="15" viewBox="0 0 24 24" fill="none">
                <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2"/>
                <path d="M20 20l-3-3" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              </svg>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Поиск товаров..."
                autoFocus
                className="w-full pl-10 pr-10 py-2.5 bg-gray-50 border border-gray-200 rounded-2xl text-sm font-medium focus:outline-none focus:border-violet-300 focus:bg-white transition-all"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                >
                  ✕
                </button>
              )}
            </div>
          )}

          {/* Category chips */}
          <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-5 px-5">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`flex-shrink-0 px-4 py-1.5 rounded-full text-xs font-bold border transition-all duration-200 ${
                  activeCategory === cat.id
                    ? "bg-violet-600 text-white border-violet-600 shadow-md shadow-violet-200"
                    : "bg-white text-gray-500 border-gray-200"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="px-4 py-5 space-y-5">
        {/* Stats banner */}
        <div className="bg-gradient-to-r from-violet-700 to-indigo-700 rounded-3xl p-5 text-white overflow-hidden relative">
          {/* decorative circle */}
          <div className="absolute -right-8 -top-8 w-32 h-32 bg-white/10 rounded-full" />
          <div className="absolute -right-4 -bottom-6 w-20 h-20 bg-white/5 rounded-full" />
          <p className="text-violet-200 text-xs font-semibold mb-2 uppercase tracking-widest">Сейчас активно</p>
          <div className="flex items-center justify-between relative z-10">
            <div className="text-center">
              <p className="text-3xl font-black">{products.length}</p>
              <p className="text-violet-300 text-xs mt-0.5">Групп</p>
            </div>
            <div className="w-px h-10 bg-violet-500" />
            <div className="text-center">
              <p className="text-3xl font-black">26%</p>
              <p className="text-violet-300 text-xs mt-0.5">Экономия</p>
            </div>
            <div className="w-px h-10 bg-violet-500" />
            <div className="text-center">
              <p className="text-3xl font-black">1.2k</p>
              <p className="text-violet-300 text-xs mt-0.5">Участников</p>
            </div>
          </div>
        </div>

        {/* Personalisation hint */}
        {user?.interests && user.interests.length > 0 && activeCategory === "all" && !searchQuery && (
          <div className="flex items-center gap-2.5 bg-violet-50 border border-violet-100 rounded-2xl px-4 py-3">
            <span className="text-base">🎯</span>
            <p className="text-xs font-semibold text-violet-700">
              Лента персонализирована под ваши интересы
            </p>
          </div>
        )}

        {/* Products */}
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((n) => (
              <div key={n} className="rounded-3xl overflow-hidden bg-white border border-gray-100">
                <div className="skeleton h-52 rounded-none" />
                <div className="p-4 space-y-2.5">
                  <div className="skeleton h-4 w-3/4 rounded-lg" />
                  <div className="skeleton h-3 w-1/2 rounded-lg" />
                  <div className="skeleton h-6 w-1/3 rounded-lg" />
                  <div className="skeleton h-2 rounded-full" />
                </div>
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-5xl mb-4">🔍</p>
            <p className="text-gray-700 font-bold">Ничего не найдено</p>
            <p className="text-sm text-gray-400 mt-1.5">Попробуйте другой запрос или категорию</p>
          </div>
        ) : (
          <div className="space-y-4">
            {products.map((product, i) => (
              <div
                key={product.id}
                className="anim-fade-up"
                style={{ animationDelay: `${i * 60}ms` }}
              >
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
