# Chatbot Lookup — Arquitectura Separada (FastAPI + PostgreSQL + Next.js)

Chatbot educativo migrado de monolito Next.js full-stack a una arquitectura desacoplada con backend en **FastAPI**, base de datos **PostgreSQL** y frontend en **Next.js**.

---

## Stack

| Capa | Tecnología |
|------|------------|
| Frontend | Next.js 15 + TypeScript + Tailwind CSS 4 + Framer Motion |
| Backend | FastAPI + SQLAlchemy 2.0 (async) + asyncpg + Pydantic v2 |
| Base de datos | PostgreSQL 16 |
| Búsqueda web | SearXNG (meta-buscador gratuito) |
| Infra | Docker Compose |

---

## Estructura

```
chatbot/
├── backend/                 # FastAPI
│   ├── app/
│   │   ├── main.py          # Entrypoint + lifespan (seed DB + carga memoria)
│   │   ├── config.py        # Pydantic Settings
│   │   ├── database.py      # SQLAlchemy async engine
│   │   ├── models.py        # ORM: Topic, KnowledgePair, QueryLog, Feedback
│   │   ├── schemas.py       # Pydantic request/response
│   │   ├── routers/         # 8 routers (chat, quiz, dashboard, etc.)
│   │   └── services/        # Lógica de negocio portada a Python
│   ├── alembic/             # Migraciones versionadas
│   ├── data/                # Archivos .txt para seeding inicial
│   ├── requirements.txt
│   └── Dockerfile
│
├── frontend/                # Next.js (solo UI)
│   ├── app/                 # 7 páginas (chat, quiz, dashboard, etc.)
│   ├── components/          # React reutilizables
│   ├── lib/
│   │   ├── api.ts           # Cliente HTTP centralizado
│   │   └── types.ts         # Tipos TypeScript
│   ├── package.json
│   ├── next.config.ts
│   └── Dockerfile
│
├── docker-compose.yml       # Orquesta postgres + backend + frontend + searxng
└── README.md
```

---

## Cómo ejecutar

### Opción A: Docker Compose (recomendado)

```bash
# 1. Construir y levantar todo
docker-compose up --build

# 2. Abrir en el navegador
# Frontend: http://localhost:3000
# Backend API: http://localhost:8000
# Backend docs: http://localhost:8000/docs
# PostgreSQL: localhost:5432
# SearXNG: http://localhost:8080
```

### Opción B: Desarrollo local

**Requisitos:** Node.js >= 18, Python >= 3.12, PostgreSQL >= 16

```bash
# --- Backend ---
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt

# Crear base de datos en PostgreSQL
# CREATE DATABASE chatbot;
# CREATE USER chatbot WITH PASSWORD 'chatbot';
# GRANT ALL PRIVILEGES ON DATABASE chatbot TO chatbot;

cp .env.example .env
# Ajustar DATABASE_URL si es necesario

uvicorn app.main:app --reload --port 8000

# --- Frontend ---
cd frontend
cp .env.local.example .env.local
# Ajustar NEXT_PUBLIC_API_URL si el backend corre en otra URL

npm install
npm run dev
```

---

## Decisiones de arquitectura

- **Caché en memoria:** FastAPI carga todo el conocimiento de PostgreSQL a memoria al iniciar. Las búsquedas son O(n) en RAM, mucho más rápidas que consultar la DB en cada request.
- **PostgreSQL como fuente de verdad:** Persistencia real de feedback, métricas (query_logs), y pares de conocimiento. Los archivos `.txt` se usan solo para seeding inicial.
- **Motor matemático seguro:** Usa `ast.parse` + namespace restringido a `math` en Python, más robusto que `new Function()` de JavaScript.
- **Difflib nativo de Python:** El motor de búsqueda usa `difflib.SequenceMatcher` y `difflib.get_close_matches`, superiores a la implementación manual en TypeScript.
- **Normalización agresiva:** Sin tildes, sin puntuación, minúsculas. Se almacena `question_normalized` en PostgreSQL para búsquedas futuras con índices GIN.

---

## Endpoints API

| Método | Ruta | Descripción |
|--------|------|-------------|
| POST | `/api/chat` | Chat principal: matemática → local → web |
| GET | `/api/status` | Lista de temas cargados |
| POST | `/api/feedback` | Guardar feedback de usuario |
| GET | `/api/quiz` | Pregunta aleatoria |
| POST | `/api/quiz/responder` | Evaluar respuesta de quiz |
| GET | `/api/dashboard` | Métricas de uso (SQL agregado) |
| GET | `/api/top` | Top 10 preguntas más consultadas |
| POST | `/api/knowledge` | Agregar conocimiento en caliente |
| GET | `/api/learn/{tema}` | Preguntas de un tema |
| POST | `/api/learn/responder` | Evaluar respuesta de aprendizaje |
| GET | `/health` | Health check |

---

## Migraciones

```bash
cd backend
alembic revision --autogenerate -m "descripcion"
alembic upgrade head
```
