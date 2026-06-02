# Chatbot Lookup Híbrido — Arquitectura Separada

Chatbot educativo de tipo "lookup" con arquitectura desacoplada:
- **Backend:** FastAPI + SQLAlchemy 2.0 (async) + PostgreSQL
- **Frontend:** Next.js 15 (App Router) + TypeScript + Tailwind CSS

El backend mantiene todo el conocimiento en memoria para búsquedas ultrarrápidas, mientras que PostgreSQL actúa como fuente de verdad persistente.

---

## Stack

| Capa | Tecnología |
|------|------------|
| Frontend | Next.js 15 + React 19 + TypeScript 5.7 + Tailwind CSS 4 + Framer Motion |
| Backend | FastAPI + Pydantic v2 + SQLAlchemy 2.0 async + asyncpg |
| Base de datos | PostgreSQL 16 |
| Búsqueda web | SearXNG (meta-buscador gratuito, self-hosted) |
| Infra | Docker Compose |

---

## Estructura del proyecto

```
chatbot/
├── backend/              # FastAPI
│   ├── app/
│   │   ├── main.py       # Entrypoint + lifespan (seed DB + carga memoria)
│   │   ├── config.py     # Pydantic Settings
│   │   ├── database.py   # SQLAlchemy async engine
│   │   ├── models.py     # ORM: Topic, KnowledgePair, QueryLog, Feedback
│   │   ├── schemas.py    # Pydantic request/response
│   │   ├── routers/      # 8 routers
│   │   └── services/     # Lógica de negocio
│   ├── alembic/          # Migraciones versionadas
│   ├── data/             # Archivos .txt para seeding inicial
│   ├── requirements.txt
│   └── Dockerfile
│
├── frontend/             # Next.js (solo UI)
│   ├── app/              # 7 páginas
│   ├── components/       # React reutilizables
│   ├── lib/
│   │   ├── api.ts        # Cliente HTTP centralizado → FastAPI
│   │   └── types.ts      # Tipos TypeScript
│   ├── package.json
│   ├── next.config.ts    # output: "standalone"
│   └── Dockerfile
│
├── docker-compose.yml    # Orquesta postgres + backend + frontend + searxng
└── README.md
```

---

## Backend (FastAPI)

### Carga en memoria (`lifespan`)

FastAPI corre como proceso persistente, por lo que al iniciar:
1. Crea tablas en PostgreSQL (`Base.metadata.create_all`)
2. Hace seed desde `data/*.txt` si la DB está vacía
3. Carga todo `knowledge_pairs` a diccionarios en RAM:
   - `memoria: dict[str, str]` — pregunta → respuesta
   - `preguntas: list[str]` — lista de preguntas
   - `normalizadas: dict[str, str]` — pregunta → versión normalizada
   - `pregunta_a_tema: dict[str, str]` — pregunta → archivo .txt

Las búsquedas son **O(n) en memoria**, sin tocar PostgreSQL.

### Motor de lookup (`services/engine.py`)

1. **Detección de tema por regex** — `topicPatterns` mapea patrones a archivos.
2. **Match exacto normalizado** — compara `normalizadas[p]` con la pregunta normalizada.
3. **Difflib aproximado** — `difflib.get_close_matches` con cutoff `0.6`.
4. **Token matching (Jaccard)** — intersección/unión de tokens, umbral `0.5`.

### Motor matemático (`services/math_engine.py`)

- Reemplaza palabras en español: `mas` → `+`, `menos` → `-`, `por` → `*`, `dividido` → `/`.
- Evalúa expresiones con `ast.parse` + namespace restringido a `math`.
- Mucho más seguro que `new Function()` de JavaScript.

### Búsqueda web (`services/web_search.py`)

- Cliente `httpx.AsyncClient` con timeout de 5 segundos.
- Endpoint: `${SEARXNG_URL}/search?q=...&format=json&language=es`
- Extrae `content` y `url` del primer resultado.

### Endpoints

| Método | Ruta | Descripción |
|--------|------|-------------|
| POST | `/api/chat` | Pipeline: matemática → local → web → ninguna. Inserta `query_log`. |
| GET | `/api/status` | Temas con cantidad y ejemplos |
| POST | `/api/feedback` | Inserta en tabla `feedback` |
| GET | `/api/quiz` | Pregunta aleatoria |
| POST | `/api/quiz/responder` | Compara respuesta usuario vs correcta |
| GET | `/api/dashboard` | Métricas agregadas desde `query_logs` |
| GET | `/api/top` | Top 10 preguntas más consultadas |
| POST | `/api/knowledge` | Inserta en DB y actualiza caché en memoria |
| GET | `/api/learn/{tema}` | Preguntas filtradas por tema |
| POST | `/api/learn/responder` | Evalúa respuesta de aprendizaje |
| GET | `/health` | Health check |

---

## Frontend (Next.js)

### Arquitectura

Next.js App Router con 7 páginas. **No tiene API Routes** — todo el backend vive en FastAPI.

### Cliente API (`lib/api.ts`)

Wrapper centralizado de `fetch` que apunta a `${NEXT_PUBLIC_API_URL}/api/...`.
Todas las páginas usan este cliente en lugar de `fetch("/api/...")`.

### Páginas

- `/` — Chat principal
- `/explorar` — Explorar temas
- `/quiz` — Modo Quiz
- `/aprender` — Aprendizaje guiado por tema
- `/dashboard` — Métricas de uso
- `/top` — Top consultas
- `/agregar` — Agregar conocimiento

### Variables de entorno

```bash
# frontend/.env.local
NEXT_PUBLIC_API_URL=http://localhost:8000
```

---

## Base de datos (PostgreSQL)

### Tablas

- `topics` — id, name, slug
- `knowledge_pairs` — id, topic_id, question, answer, question_normalized
- `query_logs` — id, question, response_type, similarity, created_at
- `feedback` — id, question, answer, rating, comment, created_at

### Índices

- `idx_knowledge_q_norm` — GIN sobre `question_normalized` (para futura búsqueda trigram)
- `idx_knowledge_topic` — B-tree sobre `topic_id`
- `idx_query_logs_type` — B-tree sobre `response_type`
- `idx_query_logs_created` — B-tree sobre `created_at`

---

## Cómo ejecutar

### Docker Compose (recomendado)

```bash
docker-compose up --build
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- Backend docs: http://localhost:8000/docs
- PostgreSQL: localhost:5432
- SearXNG: http://localhost:8080

### Desarrollo local

```bash
# Backend
cd backend
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload --port 8000

# Frontend
cd frontend
npm install
cp .env.local.example .env.local
npm run dev
```

---

## Decisiones de diseño

- **FastAPI persistente:** A diferencia de serverless de Next.js, FastAPI mantiene estado en memoria entre requests. El conocimiento se carga una sola vez al iniciar.
- **PostgreSQL como fuente de verdad:** Persistencia real de feedback, métricas y pares de conocimiento. Los archivos `.txt` se usan solo para seeding inicial.
- **Motor matemático con AST:** `ast.parse` + namespace restringido elimina riesgos de ejecución arbitraria.
- **Difflib nativo:** Python tiene `difflib.SequenceMatcher` y `get_close_matches` nativos, superiores a la implementación manual en TypeScript.
- **Normalización agresiva:** Sin tildes, sin puntuación, minúsculas. Se almacena `question_normalized` en PostgreSQL para búsquedas futuras.
- **CORS:** El backend configura `CORSMiddleware` para permitir solo orígenes definidos en `CORS_ORIGINS`.
