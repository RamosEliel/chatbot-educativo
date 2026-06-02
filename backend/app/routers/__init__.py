from fastapi import APIRouter
from .chat import router as chat_router
from .status import router as status_router
from .feedback import router as feedback_router
from .quiz import router as quiz_router
from .dashboard import router as dashboard_router
from .top import router as top_router
from .knowledge import router as knowledge_router
from .learn import router as learn_router

__all__ = [
    "chat_router",
    "status_router",
    "feedback_router",
    "quiz_router",
    "dashboard_router",
    "top_router",
    "knowledge_router",
    "learn_router",
]
