from fastapi import APIRouter, Depends

from schemas.auth import TelegramAuthResponse, TelegramUser
from security.telegram import require_telegram_user

router = APIRouter(prefix="/api/v1/auth", tags=["auth"])


def _to_telegram_user(user: dict) -> TelegramUser:
    return TelegramUser(
        id=user.get("id"),
        first_name=user.get("first_name"),
        last_name=user.get("last_name"),
        username=user.get("username"),
    )


@router.post("/telegram", response_model=TelegramAuthResponse)
async def telegram_auth(
    user: dict = Depends(require_telegram_user),
) -> TelegramAuthResponse:
    return TelegramAuthResponse(
        authenticated=True,
        user=_to_telegram_user(user),
    )


@router.get("/me", response_model=TelegramUser)
async def auth_me(
    user: dict = Depends(require_telegram_user),
) -> TelegramUser:
    return _to_telegram_user(user)
