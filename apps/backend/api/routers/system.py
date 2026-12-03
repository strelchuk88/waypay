from fastapi import APIRouter

router = APIRouter()


@router.get("/")
async def root():
    return {
        "app": "WayPay",
        "status": "running",
        "version": "0.1.0",
    }


@router.get("/health")
async def health():
    return {"status": "ok"}
