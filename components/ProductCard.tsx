"use client";
import Image from "next/image";
import Link from "next/link";
import { Product } from "@/types";
import { useApp } from "@/lib/store";
import { formatPrice, formatDeadline, progressColor } from "@/lib/utils";

interface Props { product: Product }

export default function ProductCard({ product }: Props) {
  const { joinedGroups } = useApp();
  const isJoined = joinedGroups.includes(product.id);
  const progressPct = Math.round((product.currentParticipants / product.minParticipants) * 100);
  const savings = product.individualPrice - product.groupPrice;
  const remaining = product.minParticipants - product.currentParticipants;
  const deadline = formatDeadline(product.groupDeadline);

  return (
    <Link href={`/product/${product.id}`}>
      <article className="bg-white rounded-3xl overflow-hidden border border-gray-100/80 hover:border-violet-200 hover:shadow-md hover:shadow-violet-50 transition-all duration-200 active:scale-[0.98]">
        {/* Image */}
        <div className="relative h-52 bg-gray-50 overflow-hidden">
          <Image
            src={product.images[0]}
            alt={product.nameRu}
            fill
            sizes="(max-width: 768px) 100vw, 400px"
            className="object-cover transition-transform duration-500 hover:scale-105"
          />
          {/* Overlay gradient */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />

          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
            {product.tags.map((tag) => (
              <span
                key={tag}
                className={`text-xs font-semibold px-2.5 py-1 rounded-full backdrop-blur-sm ${
                  tag.includes("Почти") || tag.includes("!")
                    ? "bg-amber-500/90 text-white"
                    : "bg-white/90 text-gray-700"
                }`}
              >
                {tag}
              </span>
            ))}
          </div>

          <div className="absolute top-3 right-3 bg-emerald-500 text-white text-xs font-bold px-2.5 py-1 rounded-full shadow">
            −{product.discount}%
          </div>

          {isJoined && (
            <div className="absolute bottom-3 left-3 bg-violet-600/90 backdrop-blur-sm text-white text-xs font-semibold px-2.5 py-1 rounded-full flex items-center gap-1">
              <svg width="10" height="10" viewBox="0 0 12 12" fill="none">
                <path d="M2 6l3 3 5-5" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Вы участвуете
            </div>
          )}

          {/* Deadline */}
          <div className="absolute bottom-3 right-3 bg-black/50 backdrop-blur-sm text-white text-xs px-2 py-1 rounded-full">
            ⏱ {deadline}
          </div>
        </div>

        {/* Content */}
        <div className="p-4">
          <div className="flex items-start justify-between gap-2 mb-1">
            <p className="text-sm font-semibold text-gray-900 leading-snug line-clamp-2 flex-1">
              {product.nameRu}
            </p>
          </div>

          <div className="flex items-center gap-2 mb-3">
            <span className="text-xs text-gray-400">{product.marketplace}</span>
            <span className="text-gray-200">·</span>
            <div className="flex items-center gap-0.5">
              <svg width="11" height="11" viewBox="0 0 12 12" fill="#f59e0b">
                <path d="M6 1l1.4 3 3.3.3-2.4 2.2.7 3.2L6 8 3 9.7l.7-3.2L1.3 4.3l3.3-.3z"/>
              </svg>
              <span className="text-xs text-gray-500 font-medium">{product.rating}</span>
              <span className="text-xs text-gray-400">({(product.reviews / 1000).toFixed(1)}k)</span>
            </div>
          </div>

          {/* Price */}
          <div className="flex items-end justify-between mb-3">
            <div>
              <p className="text-xs text-gray-400 line-through leading-none mb-0.5">
                {formatPrice(product.individualPrice, product.currencySymbol)}
              </p>
              <p className="text-xl font-extrabold text-violet-600 leading-none">
                {formatPrice(product.groupPrice, product.currencySymbol)}
              </p>
            </div>
            <div className="bg-emerald-50 border border-emerald-100 rounded-xl px-2.5 py-1.5 text-right">
              <p className="text-xs text-emerald-600 font-bold leading-none">
                −{formatPrice(savings, product.currencySymbol)}
              </p>
              <p className="text-[10px] text-emerald-500 mt-0.5">экономия</p>
            </div>
          </div>

          {/* Progress */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center">
              <span className="text-xs font-medium text-gray-600">
                {product.currentParticipants} из {product.minParticipants} участников
              </span>
              <span className={`text-xs font-bold ${progressPct >= 80 ? "text-amber-600" : "text-violet-500"}`}>
                {progressPct}%
              </span>
            </div>
            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-700 ${progressColor(progressPct)}`}
                style={{ width: `${Math.min(progressPct, 100)}%` }}
              />
            </div>
            <p className="text-[11px] text-gray-400">
              {remaining > 0
                ? `Нужно ещё ${remaining} чел. для активации групповой цены`
                : "✓ Группа набрана"}
            </p>
          </div>
        </div>
      </article>
    </Link>
  );
}
