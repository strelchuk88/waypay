import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

import {
  init,
  initData,
  miniApp,
  viewport,
} from "@tma.js/sdk";

interface TelegramUser {
  id: number;
  first_name: string;
  last_name?: string;
  username?: string;
  language_code?: string;
  photo_url?: string;
}

interface TelegramContextType {
  isTelegram: boolean;
  user: TelegramUser | null;
  initDataRaw: string | null;
  isReady: boolean;
}

const TelegramContext = createContext<TelegramContextType>({
  isTelegram: false,
  user: null,
  initDataRaw: null,
  isReady: false,
});

export function TelegramProvider({
  children,
}: {
  children: ReactNode;
}) {
  const initialized = useRef(false);

  const [telegramState, setTelegramState] =
    useState<TelegramContextType>({
      isTelegram: false,
      user: null,
      initDataRaw: null,
      isReady: false,
    });

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;

    try {
      // Инициализируем Telegram SDK
      init();

      // Восстанавливаем данные запуска
      initData.restore();

      const user = initData.user();
      const rawData = initData.raw();

      // Подключаем интерфейс Mini App
      miniApp.mount();
      miniApp.ready();

      // Разворачиваем приложение
      viewport.expand();

      // Получаем параметры viewport
      viewport.mount().catch((error) => {
        console.warn("Viewport initialization:", error);
      });

      setTelegramState({
        isTelegram: true,
        user: user
          ? {
              id: user.id,
              first_name: user.first_name,
              last_name: user.last_name,
              username: user.username,
              language_code: user.language_code,
              photo_url: user.photo_url,
            }
          : null,
        initDataRaw: rawData ?? null,
        isReady: true,
      });
    } catch (error) {
      // Приложение открыто вне Telegram
      console.info("WayPay is running in browser mode.");

      setTelegramState({
        isTelegram: false,
        user: null,
        initDataRaw: null,
        isReady: true,
      });
    }
  }, []);

  return (
    <TelegramContext.Provider value={telegramState}>
      {children}
    </TelegramContext.Provider>
  );
}

export function useTelegram() {
  return useContext(TelegramContext);
}