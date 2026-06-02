from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.database import engine, Base
from app.routers import (
    chat_router,
    status_router,
    feedback_router,
    quiz_router,
    dashboard_router,
    top_router,
    knowledge_router,
    learn_router,
)
from app.services.data_loader import seed_database_from_files, load_memory_from_db


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    await seed_database_from_files()
    await load_memory_from_db()
    yield
    # Shutdown
    await engine.dispose()


app = FastAPI(
    title="Chatbot Lookup API",
    version="2.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(chat_router)
app.include_router(status_router)
app.include_router(feedback_router)
app.include_router(quiz_router)
app.include_router(dashboard_router)
app.include_router(top_router)
app.include_router(knowledge_router)
app.include_router(learn_router)


@app.get("/health")
async def health_check():
    return {"status": "ok"}
