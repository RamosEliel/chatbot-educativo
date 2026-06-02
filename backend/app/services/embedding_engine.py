import os
from typing import List, Optional

import numpy as np
from sentence_transformers import SentenceTransformer
from sklearn.metrics.pairwise import cosine_similarity

# ---------- Configuración ----------
DEFAULT_MODEL = "sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2"
_model_name = os.getenv("EMBEDDING_MODEL", DEFAULT_MODEL)
_threshold = float(os.getenv("EMBEDDING_THRESHOLD", "0.35"))

# ---------- Estado en memoria ----------
_preguntas: List[str] = []
_respuestas: List[str] = []
_embeddings: Optional[np.ndarray] = None
_modelo: Optional[SentenceTransformer] = None


class BuscarResultado:
    def __init__(self, respuesta: str, tipo: str, similitud: float):
        self.respuesta = respuesta
        self.tipo = tipo
        self.similitud = similitud


def _get_model() -> SentenceTransformer:
    """Lazy loading del modelo de embeddings."""
    global _modelo
    if _modelo is None:
        print(f"[embedding] Cargando modelo: {_model_name} ...")
        _modelo = SentenceTransformer(_model_name)
        print("[embedding] Modelo listo.")
    return _modelo


def load_knowledge(preguntas_list: List[str], respuestas_list: List[str]) -> None:
    """Carga (o recarga) todo el conocimiento en memoria como embeddings."""
    global _embeddings
    _preguntas.clear()
    _respuestas.clear()
    _preguntas.extend(preguntas_list)
    _respuestas.extend(respuestas_list)

    if not _preguntas:
        _embeddings = None
        print("[embedding] No hay conocimiento para vectorizar.")
        return

    modelo = _get_model()
    print(f"[embedding] Vectorizando {len(_preguntas)} pares de conocimiento...")
    _embeddings = modelo.encode(
        _preguntas,
        convert_to_numpy=True,
        show_progress_bar=False,
    )
    print("[embedding] Conocimiento vectorizado y cargado en memoria.")


def add_knowledge(pregunta: str, respuesta: str) -> None:
    """Agrega un único par de conocimiento en caliente sin recalcular todo."""
    _preguntas.append(pregunta)
    _respuestas.append(respuesta)

    if _embeddings is not None and len(_embeddings) > 0:
        modelo = _get_model()
        emb = modelo.encode([pregunta], convert_to_numpy=True)
        _embeddings = np.vstack([_embeddings, emb])
    else:
        # Si aún no había embeddings, cargamos este único par
        load_knowledge([pregunta], [respuesta])


def buscar_respuesta(pregunta: str) -> Optional[BuscarResultado]:
    """
    Busca la respuesta más semánticamente similar usando embeddings.
    Devuelve None si la similitud máxima está por debajo del umbral.
    """
    if _embeddings is None or len(_preguntas) == 0:
        return None

    modelo = _get_model()
    emb_pregunta = modelo.encode([pregunta], convert_to_numpy=True)
    similitudes = cosine_similarity(emb_pregunta, _embeddings)[0]

    indice = int(np.argmax(similitudes))
    score = float(similitudes[indice])

    if score >= _threshold:
        return BuscarResultado(
            _respuestas[indice],
            "embedding",
            round(score, 3),
        )
    return None
