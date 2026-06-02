from fastapi import APIRouter, Depends
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.schemas import TopResponse, TopItem
from app.models import QueryLog

router = APIRouter(prefix="/api", tags=["top"])


@router.get("/top", response_model=TopResponse)
async def get_top(db: AsyncSession = Depends(get_db)) -> TopResponse:
    result = await db.execute(
        select(QueryLog.question, func.count(QueryLog.id).label("count"))
        .group_by(QueryLog.question)
        .order_by(func.count(QueryLog.id).desc())
        .limit(10)
    )
    rows = result.all()
    top_preguntas = [TopItem(pregunta=q, count=c) for q, c in rows]
    return TopResponse(top_preguntas=top_preguntas)
