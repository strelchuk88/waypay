import { useTelegram } from "./providers/TelegramProvider";
import {
  ScanLine,
  Banknote,
  ArrowLeftRight,
  ChevronRight,
  Globe2,
  Wallet,
  History,
  UserRound,
} from "lucide-react";

const actions = [
  {
    title: "QR-оплата",
    description: "Оплачивайте покупки за границей",
    icon: ScanLine,
    color: "bg-blue-500/15 text-blue-400",
    path: "qr",
  },
  {
    title: "Снятие наличных",
    description: "Найдите удобный способ получить наличные",
    icon: Banknote,
    color: "bg-emerald-500/15 text-emerald-400",
    path: "atm",
  },
  {
    title: "Переводы",
    description: "Переводите деньги удобным способом",
    icon: ArrowLeftRight,
    color: "bg-violet-500/15 text-violet-400",
    path: "transfers",
  },
];

function App() {
  const { user, isTelegram, isReady } = useTelegram();
  const firstName = user?.first_name || "путешественник";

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

          <button className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/5">
            <UserRound size={20} />
          </button>
        </header>

        {/* Welcome */}
        <section className="mt-9">
          <p className="text-sm text-slate-400">
            Добро пожаловать, {firstName}!
          </p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">
            Путешествуйте.
            <br/>
            Платите свободно.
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

        {/* Balance card */}
        <section
            className="relative mt-7 overflow-hidden rounded-3xl border border-blue-400/20 bg-gradient-to-br from-blue-600 to-blue-900 p-6">
          <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-blue-400/20 blur-2xl" />

          <div className="relative">
            <div className="flex items-center gap-2 text-sm text-blue-100">
              <Wallet size={17} />
              Платёжный помощник
            </div>

            <div className="mt-7 text-3xl font-bold">
              WayPay
            </div>

            <p className="mt-2 text-sm text-blue-100/80">
              Ваши платежи в путешествиях
            </p>

            <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-2 text-xs">
              <Globe2 size={14} />
              Путешествуйте по всему миру
            </div>
          </div>
        </section>

        {/* Main actions */}
        <section className="mt-9">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold">
              Что хотите сделать?
            </h2>
          </div>

          <div className="space-y-3">
            {actions.map((action) => {
              const Icon = action.icon;

              return (
                <button
                  key={action.path}
                  onClick={() =>
                    console.log(`Selected: ${action.path}`)
                  }
                  className="flex w-full items-center gap-4 rounded-2xl border border-white/[0.07] bg-[#111A2A] p-4 text-left transition hover:border-blue-500/40 hover:bg-[#162238] active:scale-[0.98]"
                >
                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${action.color}`}
                  >
                    <Icon size={23} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="font-medium">
                      {action.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-400">
                      {action.description}
                    </p>
                  </div>

                  <ChevronRight
                    size={19}
                    className="shrink-0 text-slate-500"
                  />
                </button>
              );
            })}
          </div>
        </section>

        {/* Recent activity */}
        <section className="mt-9">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">
              Последние операции
            </h2>
            <History size={19} className="text-slate-500" />
          </div>

          <div className="mt-4 rounded-2xl border border-white/[0.07] bg-[#111A2A] p-5 text-center">
            <History
              size={25}
              className="mx-auto text-slate-500"
            />
            <p className="mt-3 text-sm text-slate-300">
              Пока нет операций
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Здесь появится история ваших платежей
            </p>
          </div>
        </section>

      </div>

      {/* Bottom navigation */}
      <nav className="fixed inset-x-0 bottom-0 border-t border-white/[0.07] bg-[#0B1220]/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-md justify-around px-4 py-3">
          <button className="flex flex-col items-center gap-1 text-blue-400">
            <Wallet size={21} />
            <span className="text-[10px]">Главная</span>
          </button>

          <button className="flex flex-col items-center gap-1 text-slate-500">
            <ScanLine size={21} />
            <span className="text-[10px]">Оплата</span>
          </button>

          <button className="flex flex-col items-center gap-1 text-slate-500">
            <History size={21} />
            <span className="text-[10px]">История</span>
          </button>

          <button className="flex flex-col items-center gap-1 text-slate-500">
            <UserRound size={21} />
            <span className="text-[10px]">Профиль</span>
          </button>
        </div>
      </nav>
    </main>
  );
}

export default App;
