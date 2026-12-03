import { useState } from "react";
import { useTelegram } from "../features/telegram/TelegramProvider";
import {
  ScanLine,
  History,
  ChevronRight,
  Globe2,
  Wallet,
  UserRound,
} from "lucide-react";

type Lang = "ru" | "en";

const strings = {
  ru: {
    welcome: "Добро пожаловать",
    hero1: "Путешествуйте.",
    hero2: "Платите свободно.",
    assistant: "Платёжный помощник",
    assistantTagline: "Ваши платежи в путешествиях",
    guest: "путешественник",
    scan: "Сканировать QR",
    scanHint: "Наведите камеру на QR-код торговой точки",
    rate: "Курс обмена",
    fee: "Комиссия сервиса",
    history: "История платежей",
    historyEmpty: "Пока нет операций",
    historyEmptyHint: "Здесь появится история ваших платежей",
    countries: "Поддерживаемые страны",
    main: "Главная",
    pay: "Оплата",
    profile: "Профиль",
  },
  en: {
    welcome: "Welcome",
    hero1: "Travel.",
    hero2: "Pay freely.",
    assistant: "Payment assistant",
    assistantTagline: "Your payments abroad",
    guest: "traveler",
    scan: "Scan QR",
    scanHint: "Point the camera at a merchant QR code",
    rate: "Exchange rate",
    fee: "Service fee",
    history: "Payment history",
    historyEmpty: "No transactions yet",
    historyEmptyHint: "Your payment history will appear here",
    countries: "Supported countries",
    main: "Home",
    pay: "Pay",
    profile: "Profile",
  },
} as const;

const countries: {
  flag: string;
  name: Record<Lang, string>;
  network: string;
}[] = [
  { flag: "🇹🇭", name: { ru: "Таиланд", en: "Thailand" }, network: "PromptPay" },
  { flag: "🇨🇳", name: { ru: "Китай", en: "China" }, network: "Alipay" },
  { flag: "🇻🇳", name: { ru: "Вьетнам", en: "Vietnam" }, network: "QR" },
  { flag: "🇮🇩", name: { ru: "Индонезия", en: "Indonesia" }, network: "QRIS" },
];

// Placeholder values — will be replaced by /api/v1/exchange/rates data.
const DEMO_RATE = "2.80 ₽ / THB";
const DEMO_FEE = "3%";

function Home() {
  const { user, isTelegram, isReady } = useTelegram();
  const [lang, setLang] = useState<Lang>("ru");

  const t = strings[lang];
  const firstName = user?.first_name || t.guest;

  return (
    <main className="min-h-screen bg-[#080D18] text-white">
      <div className="mx-auto max-w-md px-5 pb-28 pt-7">
        {/* Header */}
        <header className="flex items-center justify-between">
          <div>
            <div className="text-2xl font-bold tracking-tight">
              way<span className="text-blue-500">pay</span>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Your travel payment assistant
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex overflow-hidden rounded-full border border-white/10 bg-white/5 text-xs">
              {(["ru", "en"] as const).map((code) => (
                <button
                  key={code}
                  onClick={() => setLang(code)}
                  className={`px-3 py-1.5 uppercase transition ${
                    lang === code
                      ? "bg-blue-500 text-white"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>
          </div>
        </header>

        {/* Welcome */}
        <section className="mt-8">
          <p className="text-sm text-slate-400">
            {t.welcome}, {firstName}!
          </p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">
            {t.hero1}
            <br />
            {t.hero2}
          </h1>
        </section>

        {/* Telegram status */}
        {isReady && (
          <div className="mt-3 flex items-center gap-2">
            <span
              className={`h-2 w-2 rounded-full ${
                isTelegram ? "bg-emerald-400" : "bg-blue-400"
              }`}
            />
            <span className="text-xs text-slate-500">
              {isTelegram ? "Telegram Mini App" : "Browser Preview"}
            </span>
          </div>
        )}

        {/* Main scan action */}
        <section className="mt-7">
          <button
            onClick={() => console.log("Scan QR")}
            className="flex w-full flex-col items-center gap-3 rounded-3xl border border-blue-400/20 bg-gradient-to-br from-blue-600 to-blue-900 p-9 transition hover:border-blue-400/50 active:scale-[0.99]"
          >
            <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/15">
              <ScanLine size={32} className="text-white" />
            </span>
            <span className="text-xl font-semibold">{t.scan}</span>
            <span className="text-center text-xs leading-relaxed text-blue-100/80">
              {t.scanHint}
            </span>
          </button>
        </section>

        {/* Rate + fee */}
        <section className="mt-5 grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-white/[0.07] bg-[#111A2A] p-4">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Globe2 size={14} />
              {t.rate}
            </div>
            <div className="mt-2 text-lg font-semibold">{DEMO_RATE}</div>
          </div>
          <div className="rounded-2xl border border-white/[0.07] bg-[#111A2A] p-4">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Wallet size={14} />
              {t.fee}
            </div>
            <div className="mt-2 text-lg font-semibold">{DEMO_FEE}</div>
          </div>
        </section>

        {/* History */}
        <section className="mt-5">
          <button
            onClick={() => console.log("Open history")}
            className="flex w-full items-center gap-4 rounded-2xl border border-white/[0.07] bg-[#111A2A] p-4 text-left transition hover:border-blue-500/40 hover:bg-[#162238] active:scale-[0.98]"
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-500/15 text-blue-400">
              <History size={23} />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="font-medium">{t.history}</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-400">
                {t.historyEmptyHint}
              </p>
            </div>
            <ChevronRight size={19} className="shrink-0 text-slate-500" />
          </button>
        </section>

        {/* Supported countries */}
        <section className="mt-9">
          <h2 className="text-lg font-semibold">{t.countries}</h2>
          <div className="mt-4 space-y-2">
            {countries.map((country) => (
              <div
                key={country.network}
                className="flex items-center gap-3 rounded-xl border border-white/[0.07] bg-[#111A2A] px-4 py-3"
              >
                <span className="text-xl">{country.flag}</span>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-medium">
                    {country.name[lang]}
                  </div>
                </div>
                <span className="text-xs text-slate-500">
                  {country.network}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Bottom navigation */}
      <nav className="fixed inset-x-0 bottom-0 border-t border-white/[0.07] bg-[#0B1220]/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-md justify-around px-4 py-3">
          <button className="flex flex-col items-center gap-1 text-blue-400">
            <Wallet size={21} />
            <span className="text-[10px]">{t.main}</span>
          </button>

          <button className="flex flex-col items-center gap-1 text-slate-500">
            <ScanLine size={21} />
            <span className="text-[10px]">{t.pay}</span>
          </button>

          <button className="flex flex-col items-center gap-1 text-slate-500">
            <History size={21} />
            <span className="text-[10px]">{t.history}</span>
          </button>

          <button className="flex flex-col items-center gap-1 text-slate-500">
            <UserRound size={21} />
            <span className="text-[10px]">{t.profile}</span>
          </button>
        </div>
      </nav>
    </main>
  );
}

export default Home;
