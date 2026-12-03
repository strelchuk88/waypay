const API_URL = import.meta.env.VITE_API_URL;

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  if (!response.ok) {
    throw new Error(`API Error: ${response.status}`);
  }

  return response.json() as Promise<T>;
}

export interface TelegramAuthResponse {
  authenticated: boolean;
  user: {
    id: number;
    first_name?: string;
    last_name?: string;
    username?: string;
  };
}

export async function authenticateTelegram(
  initData: string
): Promise<TelegramAuthResponse> {
  return apiRequest<TelegramAuthResponse>("/auth/telegram", {
    method: "POST",
    headers: {
      Authorization: `tma ${initData}`,
    },
  });
}
