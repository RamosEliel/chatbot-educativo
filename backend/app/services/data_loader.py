import os
import re
from typing import Any
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import AsyncSessionLocal
from app.models import Topic, KnowledgePair
from app.services.normalize import normalizar
from app.services.engine import memoria, preguntas, normalizadas, pregunta_a_tema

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
    """Carga todo el conocimiento de PostgreSQL a memoria."""
    memoria.clear()
    preguntas.clear()
    normalizadas.clear()
    pregunta_a_tema.clear()

    async with AsyncSessionLocal() as session:
        result = await session.execute(
            select(KnowledgePair, Topic).join(Topic, KnowledgePair.topic_id == Topic.id)
        )
        rows = result.all()
        for kp, topic in rows:
            memoria[kp.question] = kp.answer
            preguntas.append(kp.question)
            normalizadas[kp.question] = kp.question_normalized
            pregunta_a_tema[kp.question] = f"{topic.slug}.txt"

    print(f"[memory] Loaded {len(preguntas)} knowledge pairs into memory.")


async def add_knowledge_to_memory(question: str, answer: str, tema_slug: str) -> None:
    """Agrega un par de conocimiento en caliente a la memoria."""
    memoria[question] = answer
    if question not in preguntas:
        preguntas.append(question)
    normalizadas[question] = normalizar(question)
    pregunta_a_tema[question] = f"{tema_slug}.txt"
