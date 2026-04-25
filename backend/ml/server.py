import os
from contextlib import asynccontextmanager
from typing import AsyncGenerator, Optional

import redis.asyncio as redis
from fastapi import FastAPI, HTTPException, status
from pydantic import BaseModel, Field
import numpy as np


redis_client: Optional[redis.Redis] = None


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None, None]:
    global redis_client
    redis_url = os.getenv("REDIS_URL", "redis://localhost:6379")
    redis_client = redis.from_url(
        redis_url,
        encoding="utf-8",
        decode_responses=True,
    )
    yield
    await redis_client.close()


app = FastAPI(
    title="Crisis Response ML Service",
    description="AI/ML service for report triage and verification",
    version="1.0.0",
    lifespan=lifespan,
)


class ReportInput(BaseModel):
    report_id: int
    title: str
    description: Optional[str] = None
    latitude: float = Field(..., ge=-90, le=90)
    longitude: float = Field(..., ge=-180, le=180)
    incident_type: str


class TriageResult(BaseModel):
    report_id: int
    priority: str
    trust_score: float
    severity_score: float
    recommendation: str
    nearby_reports_count: int


@app.get("/health")
async def health_check():
    if redis_client:
        await redis_client.ping()
    return {"status": "healthy"}


@app.post("/triage", response_model=TriageResult)
async def triage_report(report: ReportInput) -> TriageResult:
    priority, trust_score, severity = calculate_priority(
        report.title,
        report.description,
        report.incident_type,
    )
    
    nearby_count = await get_nearby_reports_count(
        report.latitude,
        report.longitude,
    )
    
    recommendation = generate_recommendation(priority, trust_score, nearby_count)
    
    return TriageResult(
        report_id=report.report_id,
        priority=priority,
        trust_score=trust_score,
        severity_score=severity,
        recommendation=recommendation,
        nearby_reports_count=nearby_count,
    )


@app.post("/batch-triage")
async def batch_triage(reports: list[ReportInput]) -> list[TriageResult]:
    results = []
    for report in reports:
        result = await triage_report(report)
        results.append(result)
    return results


def calculate_priority(
    title: str,
    description: Optional[str],
    incident_type: str,
) -> tuple[str, float, float]:
    text = f"{title} {description or ''}".lower()
    
    critical_keywords = [
        "death", "died", "kill", "trapped", "collapse", "explosion",
        "casualty", "missing", "stuck", "fatal", "critical emergency",
    ]
    high_keywords = [
        "fire", "flood", "injury", "danger", "urgent", "rescue",
        "evacuation", "damage", "destroyed", "emergency",
    ]
    medium_keywords = [
        "warning", "alert", "prepare", "precaution", "monitor",
    ]
    
    severity = 0.3
    priority = "low"
    
    for kw in critical_keywords:
        if kw in text:
            severity = 1.0
            priority = "critical"
            break
    if priority == "low":
        for kw in high_keywords:
            if kw in text:
                severity = 0.7
                priority = "high"
                break
    if priority == "low":
        for kw in medium_keywords:
            if kw in text:
                severity = 0.5
                priority = "medium"
                break
    
    incident_priority_map = {
        "earthquake": "critical",
        "tsunami": "critical",
        "flood": "high",
        "fire": "high",
        "storm": "medium",
        "landslide": "high",
        "medical": "high",
    }
    if incident_type in incident_priority_map:
        inc_prio = incident_priority_map[incident_type]
        priority_order = {"critical": 4, "high": 3, "medium": 2, "low": 1}
        if priority_order.get(inc_prio, 0) > priority_order.get(priority, 0):
            priority = inc_prio
    
    trust_score = 50.0 + (severity * 30)
    
    return priority, trust_score, severity


async def get_nearby_reports_count(lat: float, lon: float) -> int:
    if not redis_client:
        return 0
    key = f"reports:geo:{lat:.2f}:{lon:.2f}"
    count = await redis_client.get(key)
    return int(count) if count else 0


def generate_recommendation(priority: str, trust_score: float, nearby: int) -> str:
    if priority == "critical":
        if trust_score > 70:
            return "IMMEDIATE_DISPATCH"
        return "VERIFIED_DISPATCH"
    elif priority == "high":
        if nearby > 5:
            return "PRIORITY_RESPONSE"
        return "SCHEDULED_RESPONSE"
    elif priority == "medium":
        return "MONITOR"
    return "LOG_ONLY"


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)