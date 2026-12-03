from fastapi import APIRouter, Header, HTTPException

from schemas.auth import TelegramAuthResponse, TelegramUser
from security.telegram import verify_telegram_init_data

router = APIRouter()


@router.post("/auth/telegram", response_model=TelegramAuthResponse)
async def telegram_auth(
    authorization: str = Header(default="", alias="Authorization"),
) -> TelegramAuthResponse:
    if not authorization.startswith("tma "):
        raise HTTPException(
            status_code=401,
            detail="Missing Telegram authorization",
        )

    init_data = authorization[4:]
    user = verify_telegram_init_data(init_data)

    return TelegramAuthResponse(
        authenticated=True,
        user=TelegramUser(
            id=user.get("id"),
            first_name=user.get("first_name"),
            last_name=user.get("last_name"),
            username=user.get("username"),
        ),
    )
