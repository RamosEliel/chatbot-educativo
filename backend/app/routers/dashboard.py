from fastapi import APIRouter, Depends
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.schemas import DashboardResponse
from app.models import QueryLog

router = APIRouter(prefix="/api", tags=["dashboard"])


@router.get("/dashboard", response_model=DashboardResponse)
async def get_dashboard(db: AsyncSession = Depends(get_db)) -> DashboardResponse:
    result = await db.execute(
        select(QueryLog.response_type, func.count(QueryLog.id))
        .group_by(QueryLog.response_type)
    )
    rows = result.all()

    metricas: dict[str, int] = {}
    for tipo, count in rows:
        metricas[tipo] = count

    # Ensure all expected keys exist with 0
    for key in ["exacta", "aproximada_difflib", "aproximada_tokens", "matematica", "web", "ninguna"]:
        if key not in metricas:
            metricas[key] = 0

    total = sum(metricas.values()) or 1
    porcentajes: dict[str, float] = {}
    for k, v in metricas.items():
        porcentajes[k] = round((v / total) * 100, 1)

    return DashboardResponse(metricas=metricas, total=total, porcentajes=porcentajes)
