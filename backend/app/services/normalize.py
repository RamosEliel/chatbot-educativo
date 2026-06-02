import re
import unicodedata


def normalizar(texto: str) -> str:
    """Normaliza texto para comparación:
    1. NFD para separar tildes
    2. Eliminar categoría Mn (acentos)
    3. Quitar puntuación, solo a-z, 0-9 y espacios
    4. Colapsar espacios
    """
    texto = unicodedata.normalize("NFD", texto)
    texto = re.sub(r"[̀-ͯ]", "", texto)
    texto = re.sub(r"[^a-z0-9 ]", "", texto.lower())
    texto = re.sub(r"\s+", " ", texto).strip()
    return texto
