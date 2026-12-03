from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routers.auth import router as auth_router
from routers.system import router as system_router


def create_app() -> FastAPI:
    app = FastAPI(
        debug=True,
        title="WayPay API",
        description="Backend for WayPay Travel Payment Assistant",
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
