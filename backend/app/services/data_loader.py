import os
import re
from typing import Any
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import AsyncSessionLocal
from app.models import Topic, KnowledgePair
from app.services.normalize import normalizar
from app.services import embedding_engine

DATA_DIR = os.path.join(os.path.dirname(__file__), "..", "..", "data")


def parse_data_file(filepath: str) -> dict[str, str]:
    with open(filepath, "r", encoding="utf-8") as f:
        content = f.read()
    pairs: dict[str, str] = {}
    regex = re.compile(r"p:([\s\S]+?)\?r:([\s\S]+?)(?=\np:|$)")
    for match in regex.finditer(content):
        pairs[match.group(1).strip()] = match.group(2).strip()
    return pairs


async def seed_database_from_files() -> None:
    """Lee archivos .txt y llena PostgreSQL."""
    async with AsyncSessionLocal() as session:
        # Check if already seeded
        result = await session.execute(select(KnowledgePair).limit(1))
        if result.scalar_one_or_none() is not None:
            return

        if not os.path.isdir(DATA_DIR):
            print(f"[seed] Data directory not found: {DATA_DIR}")
            return

        files = sorted(f for f in os.listdir(DATA_DIR) if f.endswith(".txt"))
        for filename in files:
            filepath = os.path.join(DATA_DIR, filename)
            pairs = parse_data_file(filepath)
            if not pairs:
                continue

            # Upsert topic
            slug = filename.replace(".txt", "")
            topic_name = slug.capitalize()
            result = await session.execute(select(Topic).where(Topic.slug == slug))
            topic = result.scalar_one_or_none()
            if topic is None:
                topic = Topic(name=topic_name, slug=slug)
                session.add(topic)
                await session.flush()

            for question, answer in pairs.items():
                kp = KnowledgePair(
                    topic_id=topic.id,
                    question=question,
                    answer=answer,
                    question_normalized=normalizar(question),
                )
                session.add(kp)

        await session.commit()
        print("[seed] Database seeded from .txt files.")


async def load_memory_from_db() -> None:
    """Carga todo el conocimiento de PostgreSQL a memoria del motor de embeddings."""
    preguntas_list: list[str] = []
    respuestas_list: list[str] = []

    async with AsyncSessionLocal() as session:
        result = await session.execute(
            select(KnowledgePair).order_by(KnowledgePair.id)
        )
        rows = result.scalars().all()
        for kp in rows:
            preguntas_list.append(kp.question)
            respuestas_list.append(kp.answer)

    embedding_engine.load_knowledge(preguntas_list, respuestas_list)
    print(f"[memory] Loaded {len(preguntas_list)} knowledge pairs into embedding engine.")


async def add_knowledge_to_memory(question: str, answer: str, tema_slug: str) -> None:
    """Agrega un par de conocimiento en caliente al motor de embeddings."""
    embedding_engine.add_knowledge(question, answer)
