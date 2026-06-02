import random
import difflib
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.schemas import QuizQuestionResponse, QuizAnswerRequest, QuizResponse
from app.services.normalize import normalizar
from app.services.engine import memoria, preguntas
from app.models import KnowledgePair

router = APIRouter(prefix="/api", tags=["quiz"])


@router.get("/quiz", response_model=QuizQuestionResponse)
async def get_quiz(db: AsyncSession = Depends(get_db)) -> QuizQuestionResponse:
    result = await db.execute(select(KnowledgePair.question))
    all_questions = [q for (q,) in result.all()]
    if not all_questions:
        raise HTTPException(status_code=404, detail="No hay preguntas disponibles")
    return QuizQuestionResponse(pregunta=random.choice(all_questions))


@router.post("/quiz/responder", response_model=QuizResponse)
async def post_responder(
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
