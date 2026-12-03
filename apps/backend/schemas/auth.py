from pydantic import BaseModel


class TelegramUser(BaseModel):
    id: int
    first_name: str | None = None
    last_name: str | None = None
    username: str | None = None


class TelegramAuthResponse(BaseModel):
    authenticated: bool
    user: TelegramUser
