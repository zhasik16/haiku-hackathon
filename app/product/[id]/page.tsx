"use client";
import { use, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { getProduct, joinGroupBuy, leaveGroupBuy } from "@/lib/api/products";
import { useApp } from "@/lib/store";
import { Product } from "@/types";
import { formatPrice, formatDeadline, progressColor } from "@/lib/utils";
import SimBadge from "@/components/SimBadge";

export default function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { joinedGroups, joinGroup, leaveGroup } = useApp();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);
  const [activeImg, setActiveImg] = useState(0);

  useEffect(() => {
    getProduct(id).then((p) => {
      setProduct(p);
      setLoading(false);
    });
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-white">
        <div className="skeleton h-72 rounded-none" />
        <div className="px-5 py-5 space-y-3">
          <div className="skeleton h-6 w-4/5 rounded-xl" />
          <div className="skeleton h-4 w-2/5 rounded-xl" />
          <div className="skeleton h-24 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4">
        <p className="text-5xl">😕</p>
        <p className="font-bold text-gray-700">Товар не найден</p>
        <button onClick={() => router.back()} className="text-violet-600 text-sm font-semibold">← Вернуться</button>
      </div>
    );
  }

  const isJoined = joinedGroups.includes(product.id);
  const progressPct = Math.round((product.currentParticipants / product.minParticipants) * 100);
  const savings = product.individualPrice - product.groupPrice;
  const remaining = product.minParticipants - product.currentParticipants;

  const handleToggle = async () => {
    setJoining(true);
    try {
      if (isJoined) {
        await leaveGroupBuy(product.id);
        leaveGroup(product.id);
      } else {
        await joinGroupBuy(product.id);
        joinGroup(product.id);
      }
    } finally {
      setJoining(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f5f3ff] pb-32">
      {/* Image gallery */}
      <div className="relative bg-gray-100 h-72 overflow-hidden">
        <Image
          src={product.images[activeImg] ?? product.images[0]}
          alt={product.nameRu}
          fill
          priority
          sizes="(max-width: 768px) 100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/20" />

        {/* Back button */}
        <button
          onClick={() => router.back()}
          className="absolute top-12 left-4 w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-md"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <path d="M19 12H5M5 12l7-7M5 12l7 7" stroke="#374151" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>

        {/* Discount badge */}
        <div className="absolute top-12 right-4 bg-emerald-500 text-white text-sm font-black px-3 py-1.5 rounded-full shadow-md">
          −{product.discount}%
        </div>

        {/* Deadline badge */}
        <div className="absolute bottom-4 left-4 bg-black/60 backdrop-blur-sm text-white text-xs font-semibold px-3 py-1.5 rounded-full">
          ⏱ {formatDeadline(product.groupDeadline)}
        </div>

        {/* Image dots */}
        {product.images.length > 1 && (
          <div className="absolute bottom-4 right-4 flex gap-1.5">
            {product.images.map((_, i) => (
              <button
                key={i}
                onClick={() => setActiveImg(i)}
                className={`w-2 h-2 rounded-full transition-all ${i === activeImg ? "bg-white w-5" : "bg-white/50"}`}
              />
            ))}
          </div>
        )}
      </div>

      {/* Content card */}
      <div className="px-4 -mt-5 relative z-10">
        <div className="bg-white rounded-3xl p-5 shadow-sm mb-4">
          {/* Tags */}
          <div className="flex flex-wrap gap-1.5 mb-3">
            {product.tags.map((t) => (
              <span key={t} className={`text-xs font-bold px-3 py-1 rounded-full ${t.includes("Почти") ? "bg-amber-100 text-amber-700" : "bg-violet-100 text-violet-700"}`}>
                {t}
              </span>
            ))}
            <span className="text-xs font-semibold px-3 py-1 rounded-full bg-gray-100 text-gray-500">
              {product.marketplace}
            </span>
          </div>

          <h1 className="text-lg font-black text-gray-900 leading-snug mb-1">{product.nameRu}</h1>

          {/* Rating */}
          <div className="flex items-center gap-2 mb-4">
            <div className="flex items-center gap-0.5">
              {[1,2,3,4,5].map((s) => (
                <svg key={s} width="13" height="13" viewBox="0 0 12 12" fill={s <= Math.floor(product.rating) ? "#f59e0b" : "#e5e7eb"}>
                  <path d="M6 1l1.4 3 3.3.3-2.4 2.2.7 3.2L6 8 3 9.7l.7-3.2L1.3 4.3l3.3-.3z"/>
                </svg>
              ))}
            </div>
            <span className="text-sm font-bold text-gray-800">{product.rating}</span>
            <span className="text-xs text-gray-400">{product.reviews.toLocaleString()} отзывов</span>
            <span className="text-gray-200">·</span>
            <span className="text-xs text-gray-400">{product.origin}</span>
          </div>

          {/* Price comparison block */}
          <div className="bg-gray-50 rounded-2xl p-4 mb-4">
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Сравнение цен</p>
            <div className="flex items-center justify-between py-2 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-gray-300" />
                <span className="text-sm text-gray-500">Без группы</span>
              </div>
              <span className="text-sm text-gray-400 line-through font-semibold">
                {formatPrice(product.individualPrice, product.currencySymbol)}
              </span>
            </div>
            <div className="flex items-center justify-between py-2">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-violet-500" />
                <span className="text-sm font-bold text-gray-900">С группой</span>
              </div>
              <span className="text-xl font-black text-violet-600">
                {formatPrice(product.groupPrice, product.currencySymbol)}
              </span>
            </div>
            <div className="bg-emerald-50 border border-emerald-100 rounded-xl px-3 py-2 flex items-center justify-between mt-1">
              <span className="text-sm text-emerald-700 font-bold">💰 Ваша экономия</span>
              <span className="text-base font-black text-emerald-600">
                {formatPrice(savings, product.currencySymbol)}
              </span>
            </div>
          </div>

          {/* Group progress */}
          <div className="mb-4">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-bold text-gray-900">Набор группы</p>
              <span className={`text-xs font-black px-2.5 py-1 rounded-full ${progressPct >= 80 ? "bg-amber-100 text-amber-700" : "bg-violet-100 text-violet-700"}`}>
                {progressPct}%
              </span>
            </div>
            <div className="h-3 bg-gray-100 rounded-full overflow-hidden mb-2">
              <div
                className={`h-full rounded-full ${progressColor(progressPct)} transition-all duration-700`}
                style={{ width: `${Math.min(progressPct, 100)}%` }}
              />
            </div>
            <div className="flex justify-between text-xs text-gray-500 font-medium">
              <span>👥 {product.currentParticipants} участников</span>
              <span>Нужно ещё {remaining}</span>
              <span>Цель: {product.minParticipants}</span>
            </div>
          </div>

          {/* Info pills */}
          <div className="grid grid-cols-3 gap-2">
            {[
              { icon: "📦", label: "~" + product.deliveryDays + " дней", sub: "доставка" },
              { icon: "🌍", label: product.origin, sub: "производство" },
              { icon: "💳", label: "Kaspi", sub: "оплата" },
            ].map((item) => (
              <div key={item.sub} className="bg-gray-50 rounded-2xl p-2.5 text-center">
                <p className="text-base mb-0.5">{item.icon}</p>
                <p className="text-xs font-bold text-gray-700 leading-tight">{item.label}</p>
                <p className="text-[10px] text-gray-400 mt-0.5">{item.sub}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Description */}
        <div className="bg-white rounded-3xl p-5 shadow-sm mb-4">
          <h2 className="text-sm font-black text-gray-900 uppercase tracking-widest mb-3">О товаре</h2>
          <p className="text-sm text-gray-600 leading-relaxed">{product.description}</p>

          {product.specs && Object.keys(product.specs).length > 0 && (
            <div className="mt-4 space-y-2">
              <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-2">Характеристики</p>
              {Object.entries(product.specs).map(([k, v]) => (
                <div key={k} className="flex items-center justify-between py-1.5 border-b border-gray-50">
                  <span className="text-xs text-gray-500 font-medium">{k}</span>
                  <span className="text-xs font-bold text-gray-900">{v}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* SIM badge */}
        <div className="mb-5">
          <SimBadge />
        </div>
      </div>

      {/* Sticky CTA */}
      <div className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white/95 backdrop-blur-md border-t border-gray-100 px-5 py-4 pb-8 z-50">
        <div className="flex items-center gap-3">
          <div className="flex-1">
            <p className="text-xs text-gray-400 font-medium leading-none mb-0.5">Цена с группой</p>
            <p className="text-xl font-black text-violet-600 leading-none">
              {formatPrice(product.groupPrice, product.currencySymbol)}
            </p>
          </div>
          <button
            onClick={handleToggle}
            disabled={joining}
            className={`flex-1 py-3.5 rounded-2xl font-bold text-sm transition-all active:scale-[0.97] flex items-center justify-center gap-2 ${
              isJoined
                ? "bg-gray-100 text-gray-600 hover:bg-red-50 hover:text-red-500"
                : "bg-violet-600 text-white shadow-lg shadow-violet-200 hover:bg-violet-700"
            } disabled:opacity-60`}
          >
            {joining && <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />}
            {joining ? "..." : isJoined ? "Выйти из группы" : "Присоединиться"}
          </button>
        </div>
      </div>
    </div>
  );
}
