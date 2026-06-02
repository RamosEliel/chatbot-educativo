from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.schemas import ChatRequest, ChatResponse
from app.services.math_engine import resolver_matematica
from app.services.engine import buscar_respuesta
from app.services.web_search import buscar_web
from app.services.data_loader import load_memory_from_db
from app.models import QueryLog

router = APIRouter(prefix="/api", tags=["chat"])


@router.post("/chat", response_model=ChatResponse)
async def post_chat(
    body: ChatRequest,
    db: AsyncSession = Depends(get_db),
) -> ChatResponse:
    pregunta = body.pregunta.strip()

    # Matemática primero
    math_result = resolver_matematica(pregunta)
    if math_result:
        db.add(QueryLog(question=pregunta, response_type="matematica", similarity=1.0))
        await db.commit()
        return ChatResponse(respuesta=math_result, tipo="matematica", similitud=1.0)

    # Lookup local
    result = buscar_respuesta(pregunta)
    if result:
        db.add(
            QueryLog(
                question=pregunta,
                response_type=result.tipo,
                similarity=result.similitud,
            )
        )
        await db.commit()
        return ChatResponse(
            respuesta=result.respuesta,
            tipo=result.tipo,  # type: ignore[arg-type]
            similitud=result.similitud,
        )

    # Búsqueda web externa
    web_result = await buscar_web(pregunta)
    if web_result:
        db.add(
            QueryLog(
                question=pregunta,
                response_type="web",
                similarity=0.0,
            )
        )
        await db.commit()
        return ChatResponse(
            respuesta=web_result["respuesta"],
            tipo="web",
            similitud=0.0,
            fuente=web_result.get("fuente"),
        )

    # Ninguna
    db.add(QueryLog(question=pregunta, response_type="ninguna", similarity=0.0))
    await db.commit()
    return ChatResponse(
        respuesta="Lo siento, no encontré una respuesta adecuada para tu pregunta. Intenta reformularla o consulta el explorador de temas.",
        tipo="ninguna",
        similitud=0.0,
    )
