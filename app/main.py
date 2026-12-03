from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from api.v1.auth import router as auth_router
from api.v1.system import router as system_router


def create_app() -> FastAPI:
    app = FastAPI(
        debug=True,
        title="WayPay API",
        description=(
            "Backend for the WayPay Telegram Mini App: international merchant "
            "QR payments (Thailand/China/Vietnam/Indonesia) with FX + markup."
        ),
        docs_url="/api/docs",
        version="0.1.0",
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],
        allow_credentials=False,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    app.include_router(system_router)
    app.include_router(auth_router)

    return app
