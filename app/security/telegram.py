import hashlib
import hmac
import json
import time
from urllib.parse import parse_qsl

from fastapi import Header, HTTPException

from core.config import BOT_TOKEN, MAX_AUTH_AGE


def verify_telegram_init_data(init_data: str) -> dict:
    if not BOT_TOKEN:
        raise HTTPException(
            status_code=500,
            detail="Telegram bot token is not configured",
        )

    try:
        parsed_data = dict(parse_qsl(init_data, keep_blank_values=True))

        received_hash = parsed_data.pop("hash", None)

        if not received_hash:
            raise ValueError("Missing hash")

        data_check_string = "\n".join(
            f"{key}={value}"
            for key, value in sorted(parsed_data.items())
        )

        secret_key = hmac.new(
            key=b"WebAppData",
            msg=BOT_TOKEN.encode(),
            digestmod=hashlib.sha256,
        ).digest()

        calculated_hash = hmac.new(
            key=secret_key,
            msg=data_check_string.encode(),
            digestmod=hashlib.sha256,
        ).hexdigest()

        if not hmac.compare_digest(calculated_hash, received_hash):
            raise ValueError("Invalid signature")

        auth_date = int(parsed_data.get("auth_date", "0"))

        if auth_date <= 0 or time.time() - auth_date > MAX_AUTH_AGE:
            raise ValueError("Authentication data expired")

        if auth_date > time.time() + 30:
            raise ValueError("Invalid authentication date")

        user_data = parsed_data.get("user")

        if not user_data:
            raise ValueError("User data is missing")

        return json.loads(user_data)

    except (ValueError, TypeError, json.JSONDecodeError):
        raise HTTPException(
            status_code=401,
            detail="Invalid Telegram authentication data",
        )


async def require_telegram_user(
    authorization: str = Header(default="", alias="Authorization"),
) -> dict:
    """FastAPI dependency: verify Telegram initData and return the user dict.

    The client sends initData in the ``Authorization: tma <initData>`` header.
    The Telegram ID is never trusted when passed separately from the verified
    initData (see ТЗ §9).
    """
    if not authorization.startswith("tma "):
        raise HTTPException(
            status_code=401,
            detail="Missing Telegram authorization",
        )

    return verify_telegram_init_data(authorization[4:])
