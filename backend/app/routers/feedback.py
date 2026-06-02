from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.schemas import FeedbackRequest, FeedbackResponse
from app.models import Feedback as FeedbackModel

router = APIRouter(prefix="/api", tags=["feedback"])


@router.post("/feedback", response_model=FeedbackResponse)
async def post_feedback(
    body: FeedbackRequest,
    db: AsyncSession = Depends(get_db),
) -> FeedbackResponse:
    entry = FeedbackModel(
        question=body.pregunta,
        answer=body.respuesta,
        rating=body.calificacion,
        comment=body.comentario or "",
    )
    db.add(entry)
    await db.commit()
    return FeedbackResponse(status="ok")
