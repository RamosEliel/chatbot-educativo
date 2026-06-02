import difflib
from typing import Optional
from app.services.normalize import normalizar

# ---------- In-memory caches (populated at startup) ----------
memoria: dict[str, str] = {}
preguntas: list[str] = []
normalizadas: dict[str, str] = {}
pregunta_a_tema: dict[str, str] = {}

_TOPIC_PATTERNS: dict[str, str] = {
    r"\bpython\b|\bpip\b|\bfastapi\b|\blista\b|\bdiccionario\b": "python.txt",
    r"\bred\b|\bip\b|\bfirewall\b|\bdns\b|\brouter\b": "redes.txt",
    r"\bia\b|\bneural\b|\bml\b|\boverfitting\b|\bgpu\b|\binteligencia artificial\b|\bmachine learning\b|\bdeep learning\b": "ia.txt",
    r"\bsuma\b|\bresta\b|\bfraccion\b|\bporcent\b|\baritmetica\b|\bminimo comun multiplo\b|\bmaximo comun divisor\b": "aritmetica.txt",
    r"\bmusica\b|\binstrumento\b|\btempo\b|\bescala\b|\bcompas\b|\bacorde\b|\bnota musical\b": "musica.txt",
}


def detectar_tema(pregunta: str) -> Optional[str]:
    texto = pregunta.lower()
    for patron, archivo in _TOPIC_PATTERNS.items():
        if __import__("re").search(patron, texto, __import__("re").IGNORECASE):
            return archivo
    return None


def token_similarity(a: str, b: str) -> float:
    tokens_a = set(normalizar(a).split(" "))
    tokens_b = set(normalizar(b).split(" "))
    interseccion = tokens_a & tokens_b
    union = tokens_a | tokens_b
    if not union:
        return 0.0
    return len(interseccion) / len(union)


class BuscarResultado:
    def __init__(self, respuesta: str, tipo: str, similitud: float):
        self.respuesta = respuesta
        self.tipo = tipo
        self.similitud = similitud


def buscar_respuesta(pregunta: str) -> Optional[BuscarResultado]:
    pregunta_norm = normalizar(pregunta)
    tema_detectado = detectar_tema(pregunta)

    if tema_detectado:
        candidatas = [p for p in preguntas if pregunta_a_tema.get(p) == tema_detectado]
    else:
        candidatas = list(preguntas)

    if not candidatas:
        return None

    # 1. Match exacto normalizado
    for p in candidatas:
        if normalizadas.get(p) == pregunta_norm:
            return BuscarResultado(memoria[p], "exacta", 1.0)

    # 2. Difflib close matches
    candidatas_norm = [normalizadas.get(p, "") for p in candidatas]
    if candidatas_norm:
        matches = difflib.get_close_matches(pregunta_norm, candidatas_norm, n=1, cutoff=0.6)
        if matches:
            matched_norm = matches[0]
            for p in candidatas:
                if normalizadas.get(p) == matched_norm:
                    ratio = difflib.SequenceMatcher(None, pregunta_norm, matched_norm).ratio()
                    return BuscarResultado(
                        memoria[p],
                        "aproximada_difflib",
                        round(ratio, 3),
                    )

    # 3. Token matching (Jaccard)
    mejor_similitud = 0.0
    mejor_pregunta: Optional[str] = None
    for p in candidatas:
        sim = token_similarity(pregunta, p)
        if sim > mejor_similitud:
            mejor_similitud = sim
            mejor_pregunta = p

    if mejor_similitud >= 0.5 and mejor_pregunta:
        return BuscarResultado(
            memoria[mejor_pregunta],
            "aproximada_tokens",
            round(mejor_similitud, 3),
        )

    return None
