import difflib
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.schemas import LearnTopicResponse, QuizAnswerRequest, QuizResponse
from app.services.normalize import normalizar
from app.models import Topic, KnowledgePair

router = APIRouter(prefix="/api", tags=["learn"])


@router.get("/learn/{tema}", response_model=LearnTopicResponse)
async def get_learn_topic(
    tema: str,
    db: AsyncSession = Depends(get_db),
) -> LearnTopicResponse:
    slug = tema.replace(".txt", "")
    result = await db.execute(select(Topic).where(Topic.slug == slug))
    topic = result.scalar_one_or_none()
    if not topic:
        raise HTTPException(status_code=404, detail="Tema no encontrado")

    result = await db.execute(
        select(KnowledgePair.question).where(KnowledgePair.topic_id == topic.id)
    )
    preguntas = [q for (q,) in result.all()]
    return LearnTopicResponse(
        tema=topic.name,
        cantidad=len(preguntas),
        preguntas=preguntas,
    )


@router.post("/learn/responder", response_model=QuizResponse)
async def post_learn_responder(
    body: QuizAnswerRequest,
    db: AsyncSession = Depends(get_db),
) -> QuizResponse:
    pregunta = body.pregunta.strip()
    respuesta_usuario = body.respuesta_usuario.strip()

    result = await db.execute(
        select(KnowledgePair.answer).where(KnowledgePair.question == pregunta)
    )
    row = result.first()
    if not row:
        raise HTTPException(status_code=404, detail="Pregunta no encontrada")

    respuesta_correcta = row[0]
    ratio = difflib.SequenceMatcher(
        None,
        normalizar(respuesta_usuario),
        normalizar(respuesta_correcta),
    ).ratio()

    if ratio >= 0.8:
        estado = "correcto"
    elif ratio >= 0.5:
        estado = "incompleto"
    else:
        estado = "incorrecto"

    return QuizResponse(
        estado=estado,  # type: ignore[arg-type]
        similitud=round(ratio, 3),
        respuesta_correcta=respuesta_correcta,
    )
