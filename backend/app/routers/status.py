from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.schemas import StatusResponse, ThemeInfo
from app.models import Topic, KnowledgePair

router = APIRouter(prefix="/api", tags=["status"])


@router.get("/status", response_model=StatusResponse)
async def get_status(db: AsyncSession = Depends(get_db)) -> StatusResponse:
    result = await db.execute(
        select(Topic.id, Topic.name, Topic.slug)
        .order_by(Topic.name)
    )
    topics = result.all()

    temas = []
    for topic_id, name, slug in topics:
        # Get count and first 3 questions
        count_result = await db.execute(
            select(KnowledgePair.question)
            .where(KnowledgePair.topic_id == topic_id)
            .order_by(KnowledgePair.id)
            .limit(3)
        )
        ejemplos = [q for (q,) in count_result.all()]

        total_result = await db.execute(
            select(KnowledgePair).where(KnowledgePair.topic_id == topic_id)
        )
        cantidad = len(total_result.scalars().all())

        temas.append(
            ThemeInfo(
                nombre=name,
                archivo=f"{slug}.txt",
                cantidad=cantidad,
                ejemplos=ejemplos,
            )
        )

    return StatusResponse(temas=temas)
