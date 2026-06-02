from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.schemas import KnowledgeRequest, KnowledgeResponse
from app.models import Topic, KnowledgePair
from app.services.normalize import normalizar
from app.services.data_loader import add_knowledge_to_memory

router = APIRouter(prefix="/api", tags=["knowledge"])


@router.post("/knowledge", response_model=KnowledgeResponse)
async def post_knowledge(
    body: KnowledgeRequest,
    db: AsyncSession = Depends(get_db),
) -> KnowledgeResponse:
    pregunta = body.pregunta.strip()
    respuesta = body.respuesta.strip()
    tema = body.tema.strip()
    if not tema.endswith(".txt"):
        tema += ".txt"

    slug = tema.replace(".txt", "")

    # Upsert topic
    result = await db.execute(select(Topic).where(Topic.slug == slug))
    topic = result.scalar_one_or_none()
    if topic is None:
        topic = Topic(name=slug.capitalize(), slug=slug)
        db.add(topic)
        await db.flush()

    # Insert knowledge pair
    kp = KnowledgePair(
        topic_id=topic.id,
        question=pregunta,
        answer=respuesta,
        question_normalized=normalizar(pregunta),
    )
    db.add(kp)
    await db.commit()

    # Update in-memory cache
    await add_knowledge_to_memory(pregunta, respuesta, slug)

    return KnowledgeResponse(status="ok", pregunta=pregunta, tema=tema)
