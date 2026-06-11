interface SimBadgeProps {
  compact?: boolean;
}

export default function SimBadge({ compact = false }: SimBadgeProps) {
  if (compact) {
    return (
      <span className="inline-flex items-center gap-1 bg-emerald-50 border border-emerald-200 rounded-full px-2.5 py-1 text-xs font-semibold text-emerald-700">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 pulse-dot inline-block" />
        SIM/eSIM
      </span>
    );
  }

  return (
    <div className="flex items-start gap-3 bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-100 rounded-2xl p-4">
      <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center flex-shrink-0 text-lg">
        🔐
      </div>
      <div className="flex-1">
        <div className="flex items-center gap-2 mb-0.5">
          <p className="text-sm font-bold text-emerald-800">Верификация SIM/eSIM</p>
          <span className="w-2 h-2 rounded-full bg-emerald-500 pulse-dot inline-block" />
        </div>
        <p className="text-xs text-emerald-700 leading-relaxed">
          Профиль привязан к устройству через SIM/eSIM ID.
          Транзакции защищены аппаратной идентификацией.
        </p>
        <div className="flex gap-3 mt-2">
          <span className="text-xs font-semibold text-emerald-600">✓ Профиль подтверждён</span>
          <span className="text-xs font-semibold text-emerald-600">✓ Устройство привязано</span>
        </div>
      </div>
    </div>
  );
}
