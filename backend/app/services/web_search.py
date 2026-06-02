import httpx
from app.config import settings
from app.schemas import ChatResponse


async def buscar_web(pregunta: str) -> dict | None:
    """Busca en SearXNG y devuelve el primer resultado relevante."""
    if not pregunta.strip():
        return None

    url = f"{settings.SEARXNG_URL}/search"
    params = {"q": pregunta, "format": "json", "language": "es"}

    try:
        async with httpx.AsyncClient(timeout=5.0) as client:
            res = await client.get(url, params=params)
            if res.status_code != 200:
                return None

            data = res.json()
            results = data.get("results", [])
            if not results:
                return None

            first = results[0]
            snippet = first.get("content", "").strip()
            if not snippet:
                return None

            return {
                "respuesta": snippet,
                "tipo": "web",
                "similitud": 0.0,
                "fuente": first.get("url", ""),
            }
    except Exception:
        return None
