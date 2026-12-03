export interface TelegramAuthResponse {
  authenticated: boolean;
  user: {
    id: number;
    first_name?: string;
    last_name?: string;
    username?: string;
  };
}
