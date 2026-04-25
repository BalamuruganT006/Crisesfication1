import os
from contextlib import asynccontextmanager
from typing import AsyncGenerator, Optional

import redis.asyncio as redis
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from api.config import settings

redis_client: Optional[redis.Redis] = None


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None, None]:
    global redis_client
    try:
        redis_client = redis.from_url(
            settings.redis_url,
            encoding="utf-8",
            decode_responses=True,
        )
        await redis_client.ping()
    except Exception:
        print(f"Redis not available at {settings.redis_url}")
    yield
    if redis_client:
        await redis_client.close()


app = FastAPI(
    title="Rapid Crisis Response API",
    description="Backend API for national emergency/disaster response system",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    return JSONResponse(
        status_code=500,
        content={"detail": str(exc)},
    )


@app.get("/health")
async def health_check():
    redis_status = "disconnected"
    if redis_client:
        try:
            await redis_client.ping()
            redis_status = "connected"
        except Exception:
            pass
    return {"status": "healthy", "redis": redis_status}


@app.get("/")
async def root():
    return {
        "name": "Rapid Crisis Response API",
        "version": "1.0.0",
        "docs": "/docs",
    }


from api.routes import alerts, incidents, resources, users, teams

app.include_router(alerts.router, prefix="/api/v1/alerts", tags=["Alerts"])
app.include_router(incidents.router, prefix="/api/v1/incidents", tags=["Incidents"])
app.include_router(resources.router, prefix="/api/v1/resources", tags=["Resources"])
app.include_router(teams.router, prefix="/api/v1/teams", tags=["Teams"])
app.include_router(users.router, prefix="/api/v1/users", tags=["Users"])