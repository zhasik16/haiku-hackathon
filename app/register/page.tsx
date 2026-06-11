"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/lib/store";
import { registerUser, verifySimEsim } from "@/lib/api/auth";

const CITIES = ["Алматы", "Астана", "Шымкент", "Актобе", "Тараз", "Павлодар", "Семей", "Атырау"];
const GENDERS = [
  { value: "male", label: "Мужской" },
  { value: "female", label: "Женский" },
  { value: "other", label: "Другой" },
];
const BUDGETS = [
  { value: "0-30000", label: "до 30 000 ₸" },
  { value: "30000-80000", label: "30 000 – 80 000 ₸" },
  { value: "80000-200000", label: "80 000 – 200 000 ₸" },
  { value: "200000+", label: "от 200 000 ₸" },
];

type SimState = "idle" | "verifying" | "done";

export default function RegisterPage() {
  const router = useRouter();
  const { setUser, setAccessToken } = useApp();

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "", age: "", gender: "", city: "", budget: "", phone: "",
  });
  const [simState, setSimState] = useState<SimState>("idle");
  const [simId, setSimId] = useState<string | undefined>();
  const [error, setError] = useState("");

  const set = (k: string, v: string) => {
    setForm((p) => ({ ...p, [k]: v }));
    setError("");
  };

  const validateStep = () => {
    if (step === 1) {
      if (!form.name.trim()) return "Введите ваше имя";
      if (!form.age || Number(form.age) < 14) return "Укажите корректный возраст";
      if (!form.gender) return "Выберите пол";
    }
    if (step === 2) {
      if (!form.city) return "Выберите город";
      if (!form.budget) return "Выберите бюджет";
    }
    return "";
  };

  const nextStep = () => {
    const err = validateStep();
    if (err) { setError(err); return; }
    setStep((s) => s + 1);
  };

  const handleSimVerify = async () => {
    if (!form.phone) { setError("Введите номер телефона"); return; }
    setSimState("verifying");
    try {
      const result = await verifySimEsim(form.phone);
      setSimId(result.simId);
      setSimState("done");
    } catch {
      setSimState("idle");
      setError("Ошибка верификации. Попробуйте снова.");
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError("");
    try {
      const result = await registerUser({
        name: form.name,
        phone: form.phone,
        age: Number(form.age),
        gender: form.gender,
        city: form.city,
        budget: form.budget,
        interests: [],
        simId,
      });
      setUser(result.user);
      setAccessToken(result.accessToken);
      router.push("/interests");
    } catch {
      setError("Ошибка регистрации. Попробуйте снова.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* Top gradient hero */}
      <div className="bg-gradient-to-br from-violet-600 via-violet-500 to-indigo-600 px-5 pt-14 pb-8">
        <div className="flex items-center gap-2.5 mb-6">
          <div className="w-9 h-9 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center">
            <span className="text-white font-black text-base">G</span>
          </div>
          <span className="font-bold text-white text-lg tracking-tight">GroupBuy</span>
        </div>

        <h1 className="text-2xl font-black text-white leading-tight">
          {step === 1 && "Добро пожаловать!"}
          {step === 2 && "Расскажите о себе"}
          {step === 3 && "Верификация"}
        </h1>
        <p className="text-violet-200 text-sm mt-1.5">
          {step === 1 && "Создайте аккаунт за 3 шага"}
          {step === 2 && "Подберём лучшие предложения"}
          {step === 3 && "Защитите аккаунт через SIM/eSIM"}
        </p>

        {/* Progress dots */}
        <div className="flex gap-2 mt-5">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className={`h-1.5 rounded-full transition-all duration-500 ${
                s < step ? "bg-white w-6" : s === step ? "bg-white w-10" : "bg-white/30 w-6"
              }`}
            />
          ))}
        </div>
      </div>

      {/* Form content */}
      <div className="flex-1 px-5 py-6 space-y-4">
        {step === 1 && (
          <>
            <div>
              <label className="text-xs font-bold text-gray-500 uppercase tracking-widest block mb-2">Имя</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => set("name", e.target.value)}
                placeholder="Ваше имя"
                className="w-full px-4 py-3.5 bg-gray-50 border border-gray-200 rounded-2xl text-sm font-medium focus:outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100 focus:bg-white transition-all placeholder:text-gray-300"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-gray-500 uppercase tracking-widest block mb-2">Возраст</label>
              <input
                type="number"
                value={form.age}
                onChange={(e) => set("age", e.target.value)}
                placeholder="Сколько вам лет?"
                min="14" max="99"
                className="w-full px-4 py-3.5 bg-gray-50 border border-gray-200 rounded-2xl text-sm font-medium focus:outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100 focus:bg-white transition-all placeholder:text-gray-300"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-gray-500 uppercase tracking-widest block mb-2">Пол</label>
              <div className="flex gap-2">
                {GENDERS.map((g) => (
                  <button
                    key={g.value}
                    onClick={() => set("gender", g.value)}
                    className={`flex-1 py-3.5 rounded-2xl text-sm font-semibold border-2 transition-all ${
                      form.gender === g.value
                        ? "bg-violet-600 text-white border-violet-600 shadow-md shadow-violet-200"
                        : "bg-white text-gray-500 border-gray-200"
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <div>
              <label className="text-xs font-bold text-gray-500 uppercase tracking-widest block mb-2">Город</label>
              <div className="grid grid-cols-2 gap-2">
                {CITIES.map((city) => (
                  <button
                    key={city}
                    onClick={() => set("city", city)}
                    className={`py-3 rounded-2xl text-sm font-semibold border-2 transition-all ${
                      form.city === city
                        ? "bg-violet-600 text-white border-violet-600 shadow-md shadow-violet-200"
                        : "bg-white text-gray-500 border-gray-200"
                    }`}
                  >
                    {city}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-xs font-bold text-gray-500 uppercase tracking-widest block mb-2">Ежемесячный бюджет</label>
              <div className="space-y-2">
                {BUDGETS.map((b) => (
                  <button
                    key={b.value}
                    onClick={() => set("budget", b.value)}
                    className={`w-full py-3.5 px-4 rounded-2xl text-sm font-semibold border-2 flex items-center justify-between transition-all ${
                      form.budget === b.value
                        ? "bg-violet-50 text-violet-700 border-violet-400"
                        : "bg-white text-gray-600 border-gray-200"
                    }`}
                  >
                    <span>{b.label}</span>
                    {form.budget === b.value && (
                      <span className="w-5 h-5 bg-violet-600 rounded-full flex items-center justify-center">
                        <svg width="10" height="10" viewBox="0 0 12 12" fill="none">
                          <path d="M2 6l3 3 5-5" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <div className="bg-gray-50 rounded-3xl p-5">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-violet-100 rounded-2xl flex items-center justify-center text-2xl">📱</div>
                <div>
                  <p className="font-bold text-gray-900 text-sm">Номер телефона</p>
                  <p className="text-xs text-gray-400 mt-0.5">Для верификации SIM/eSIM</p>
                </div>
              </div>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => set("phone", e.target.value)}
                placeholder="+7 (___) ___-__-__"
                className="w-full px-4 py-3.5 bg-white border-2 border-gray-200 rounded-2xl text-sm font-medium focus:outline-none focus:border-violet-400 transition-all mb-3"
              />

              {simState === "idle" && (
                <button
                  onClick={handleSimVerify}
                  className="w-full py-3.5 bg-violet-600 text-white rounded-2xl text-sm font-bold hover:bg-violet-700 transition-colors"
                >
                  Верифицировать SIM/eSIM
                </button>
              )}

              {simState === "verifying" && (
                <div className="flex items-center justify-center gap-2.5 py-3.5 bg-violet-50 rounded-2xl">
                  <div className="w-4 h-4 border-2 border-violet-600 border-t-transparent rounded-full animate-spin" />
                  <span className="text-sm font-semibold text-violet-700">Проверяем SIM/eSIM ID...</span>
                </div>
              )}

              {simState === "done" && (
                <div className="flex items-center gap-2.5 py-3.5 bg-emerald-50 rounded-2xl px-4">
                  <div className="w-8 h-8 bg-emerald-500 rounded-full flex items-center justify-center flex-shrink-0">
                    <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                      <path d="M3 8l4 4 6-6" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-bold text-emerald-800">SIM/eSIM верифицирован</p>
                    <p className="text-xs text-emerald-600 font-mono mt-0.5">{simId}</p>
                  </div>
                </div>
              )}
            </div>

            <div className="bg-amber-50 border border-amber-100 rounded-2xl p-4">
              <p className="text-xs text-amber-700 leading-relaxed">
                <span className="font-bold block mb-1">Что такое SIM/eSIM верификация?</span>
                Ваш профиль привязывается к уникальному ID вашей SIM-карты.
                Это защищает от мошенничества и даёт доступ к групповым покупкам.
              </p>
            </div>

            <p className="text-center text-xs text-gray-400">
              Верификация необязательна, но рекомендуется
            </p>
          </>
        )}

        {error && (
          <div className="flex items-center gap-2 bg-red-50 border border-red-100 text-red-600 text-sm font-medium px-4 py-3 rounded-2xl">
            <span>⚠️</span>
            <span>{error}</span>
          </div>
        )}
      </div>

      {/* CTA */}
      <div className="px-5 pb-10 pt-2 space-y-3">
        {step < 3 ? (
          <button
            onClick={nextStep}
            className="w-full py-4 bg-violet-600 text-white rounded-2xl font-bold text-base shadow-lg shadow-violet-200 hover:bg-violet-700 active:scale-[0.98] transition-all"
          >
            Продолжить
          </button>
        ) : (
          <>
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="w-full py-4 bg-violet-600 text-white rounded-2xl font-bold text-base shadow-lg shadow-violet-200 hover:bg-violet-700 active:scale-[0.98] transition-all disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {loading && <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />}
              {loading ? "Создаём аккаунт..." : "Создать аккаунт"}
            </button>
            {step === 3 && simState !== "done" && (
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="w-full py-3.5 text-gray-500 text-sm font-medium"
              >
                Пропустить верификацию →
              </button>
            )}
          </>
        )}

        {step > 1 && (
          <button onClick={() => setStep((s) => s - 1)} className="w-full py-2 text-gray-400 text-sm font-medium">
            ← Назад
          </button>
        )}
      </div>
    </div>
  );
}
