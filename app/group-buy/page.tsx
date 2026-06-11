"use client";
import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useApp } from "@/lib/store";
import { getProducts, leaveGroupBuy } from "@/lib/api/products";
import { Product } from "@/types";
import { formatPrice, formatDeadline, progressColor } from "@/lib/utils";
import BottomNav from "@/components/BottomNav";

export default function GroupBuyPage() {
  const { joinedGroups, leaveGroup, notifications, markNotificationsRead } = useApp();
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [leavingId, setLeavingId] = useState<string | null>(null);

  useEffect(() => {
    markNotificationsRead();
    getProducts({ limit: 50 }).then((r) => {
      setAllProducts(r.data);
      setLoading(false);
    });
  }, [markNotificationsRead]);

  const myProducts = allProducts.filter((p) => joinedGroups.includes(p.id));
  const openGroups = allProducts.filter((p) => !joinedGroups.includes(p.id));

  const totalSaved = myProducts.reduce(
    (sum, p) => sum + (p.individualPrice - p.groupPrice), 0
  );

  const handleLeave = async (productId: string) => {
    setLeavingId(productId);
    try {
      await leaveGroupBuy(productId);
      leaveGroup(productId);
    } finally {
      setLeavingId(null);
    }
  };

  return (
    <div className="min-h-screen pb-24 bg-[#f5f3ff]">
      {/* Header */}
      <div className="bg-white px-5 pt-12 pb-5 sticky top-0 z-40 shadow-sm">
        <h1 className="text-2xl font-black text-gray-900">Группы</h1>
        <p className="text-sm text-gray-400 font-medium mt-0.5">Ваши активные заявки</p>
      </div>

      <div className="px-4 py-5 space-y-6">
        {/* Savings summary */}
        {myProducts.length > 0 && (
          <div className="bg-gradient-to-r from-emerald-500 to-teal-500 rounded-3xl p-5 text-white relative overflow-hidden">
            <div className="absolute -right-6 -top-6 w-28 h-28 bg-white/10 rounded-full" />
            <div className="absolute -right-2 -bottom-4 w-16 h-16 bg-white/5 rounded-full" />
            <p className="text-emerald-100 text-xs font-bold uppercase tracking-widest mb-1">Ваша экономия</p>
            <p className="text-4xl font-black leading-none relative z-10">
              {formatPrice(totalSaved, "₸")}
            </p>
            <p className="text-emerald-100 text-sm mt-2 relative z-10">
              в {myProducts.length} {myProducts.length === 1 ? "группе" : "группах"}
            </p>
          </div>
        )}

        {/* My groups */}
        <section>
          <div className="flex items-center gap-2 mb-3">
            <h2 className="text-base font-black text-gray-900">Мои группы</h2>
            {myProducts.length > 0 && (
              <span className="bg-violet-600 text-white text-xs font-black px-2 py-0.5 rounded-full">
                {myProducts.length}
              </span>
            )}
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2].map((n) => (
                <div key={n} className="bg-white rounded-3xl p-4 flex gap-3">
                  <div className="skeleton w-16 h-16 rounded-2xl flex-shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="skeleton h-4 w-3/4 rounded-lg" />
                    <div className="skeleton h-3 w-1/2 rounded-lg" />
                    <div className="skeleton h-2 rounded-full" />
                  </div>
                </div>
              ))}
            </div>
          ) : myProducts.length === 0 ? (
            <div className="bg-white rounded-3xl border-2 border-dashed border-gray-200 p-10 text-center">
              <div className="w-16 h-16 bg-violet-50 rounded-full flex items-center justify-center mx-auto mb-3 text-3xl">
                👥
              </div>
              <p className="font-bold text-gray-700">Вы пока не в группах</p>
              <p className="text-sm text-gray-400 mt-1">Присоединяйтесь к группе в ленте</p>
              <Link
                href="/feed"
                className="inline-block mt-4 px-5 py-2.5 bg-violet-600 text-white text-sm font-bold rounded-2xl shadow-md shadow-violet-200"
              >
                Смотреть товары →
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {myProducts.map((product) => {
                const pct = Math.round((product.currentParticipants / product.minParticipants) * 100);
                const savings = product.individualPrice - product.groupPrice;
                const isLeaving = leavingId === product.id;
                return (
                  <div key={product.id} className="bg-white rounded-3xl overflow-hidden shadow-sm border border-gray-100">
                    <div className="flex gap-0">
                      {/* Image strip */}
                      <div className="relative w-24 flex-shrink-0">
                        <Image
                          src={product.images[0]}
                          alt={product.nameRu}
                          fill
                          sizes="96px"
                          className="object-cover"
                        />
                      </div>
                      {/* Info */}
                      <div className="flex-1 p-4 min-w-0">
                        <div className="flex items-start justify-between gap-1 mb-1">
                          <p className="text-sm font-bold text-gray-900 leading-snug line-clamp-2 flex-1">
                            {product.nameRu}
                          </p>
                          <span className="flex-shrink-0 w-5 h-5 bg-violet-600 rounded-full flex items-center justify-center">
                            <svg width="8" height="8" viewBox="0 0 10 10" fill="none">
                              <path d="M1.5 5l2.5 2.5 4.5-4.5" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                            </svg>
                          </span>
                        </div>
                        <p className="text-xs text-gray-400 mb-2">{product.marketplace} · {formatDeadline(product.groupDeadline)}</p>

                        {/* Progress */}
                        <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden mb-1">
                          <div
                            className={`h-full rounded-full ${progressColor(pct)}`}
                            style={{ width: `${Math.min(pct, 100)}%` }}
                          />
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] text-gray-400 font-medium">
                            {product.currentParticipants}/{product.minParticipants} уч.
                          </span>
                          <span className="text-[10px] text-emerald-600 font-bold">
                            −{formatPrice(savings, "₸")}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Action row */}
                    <div className="flex border-t border-gray-50">
                      <Link
                        href={`/product/${product.id}`}
                        className="flex-1 py-3 text-center text-xs font-bold text-violet-600 hover:bg-violet-50 transition-colors"
                      >
                        Подробнее
                      </Link>
                      <div className="w-px bg-gray-50" />
                      <div className="flex-1 flex items-center justify-center">
                        <p className="text-sm font-black text-gray-900">
                          {formatPrice(product.groupPrice, "₸")}
                        </p>
                      </div>
                      <div className="w-px bg-gray-50" />
                      <button
                        onClick={() => handleLeave(product.id)}
                        disabled={isLeaving}
                        className="flex-1 py-3 text-center text-xs font-bold text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors disabled:opacity-50"
                      >
                        {isLeaving ? "..." : "Выйти"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Open groups you haven't joined */}
        {!loading && openGroups.length > 0 && (
          <section>
            <h2 className="text-base font-black text-gray-900 mb-3">Открытые группы</h2>
            <div className="space-y-2.5">
              {openGroups.map((product) => {
                const pct = Math.round((product.currentParticipants / product.minParticipants) * 100);
                return (
                  <Link key={product.id} href={`/product/${product.id}`}>
                    <div className="bg-white rounded-2xl p-3.5 flex items-center gap-3 border border-gray-100 hover:border-violet-200 active:scale-[0.98] transition-all">
                      <div className="relative w-14 h-14 rounded-xl overflow-hidden flex-shrink-0 bg-gray-50">
                        <Image
                          src={product.images[0]}
                          alt={product.nameRu}
                          fill
                          sizes="56px"
                          className="object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-900 line-clamp-1">{product.nameRu}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <div className="h-1.5 bg-gray-100 rounded-full flex-1 overflow-hidden">
                            <div
                              className={`h-full rounded-full ${progressColor(pct)}`}
                              style={{ width: `${Math.min(pct, 100)}%` }}
                            />
                          </div>
                          <span className="text-[10px] text-gray-400 font-medium whitespace-nowrap">
                            {product.currentParticipants}/{product.minParticipants}
                          </span>
                        </div>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="text-sm font-black text-violet-600">{formatPrice(product.groupPrice, "₸")}</p>
                        <p className="text-[10px] text-emerald-600 font-bold mt-0.5">−{product.discount}%</p>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}
      </div>

      <BottomNav />
    </div>
  );
}
