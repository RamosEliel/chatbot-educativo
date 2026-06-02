from pydantic import BaseModel, Field
from typing import Optional, Literal
from datetime import datetime


# ---------- Chat ----------
class ChatRequest(BaseModel):
    pregunta: str = Field(..., min_length=1)


class ChatResponse(BaseModel):
    respuesta: str
    tipo: Literal["exacta", "aproximada_difflib", "aproximada_tokens", "matematica", "web", "ninguna"]
    similitud: float
    fuente: Optional[str] = None


# ---------- Feedback ----------
class FeedbackRequest(BaseModel):
    pregunta: str = Field(..., min_length=1)
    respuesta: str = Field(..., min_length=1)
    calificacion: str = Field(..., min_length=1)
    comentario: Optional[str] = ""


class FeedbackResponse(BaseModel):
    status: str


# ---------- Quiz ----------
class QuizQuestionResponse(BaseModel):
    pregunta: str


class QuizAnswerRequest(BaseModel):
    pregunta: str = Field(..., min_length=1)
    respuesta_usuario: str = Field(..., min_length=1)


class QuizResponse(BaseModel):
    estado: Literal["correcto", "incompleto", "incorrecto"]
    similitud: float
    respuesta_correcta: str


# ---------- Status / Topics ----------
class ThemeInfo(BaseModel):
    nombre: str
    archivo: str
    cantidad: int
    ejemplos: list[str]


class StatusResponse(BaseModel):
    temas: list[ThemeInfo]


# ---------- Dashboard ----------
class DashboardResponse(BaseModel):
    metricas: dict[str, int]
    total: int
    porcentajes: dict[str, float]


# ---------- Top ----------
class TopItem(BaseModel):
    pregunta: str
    count: int


class TopResponse(BaseModel):
    top_preguntas: list[TopItem]


# ---------- Knowledge ----------
class KnowledgeRequest(BaseModel):
    pregunta: str = Field(..., min_length=1)
    respuesta: str = Field(..., min_length=1)
    tema: str = Field(..., min_length=1)


class KnowledgeResponse(BaseModel):
    status: str
    pregunta: str
    tema: str


# ---------- Learn ----------
class LearnTopicResponse(BaseModel):
    tema: str
    cantidad: int
    preguntas: list[str]
