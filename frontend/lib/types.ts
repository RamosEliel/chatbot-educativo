export interface ChatRequest {
  pregunta: string;
}

export interface ChatResponse {
  respuesta: string;
  tipo: 'embedding' | 'matematica' | 'ninguna';
  similitud: number;
  fuente?: string;
}

export interface FeedbackRequest {
  pregunta: string;
  respuesta: string;
  calificacion: string;
  comentario?: string;
}

export interface QuizResponse {
  estado: 'correcto' | 'incompleto' | 'incorrecto';
  similitud: number;
  respuesta_correcta: string;
}

export interface ThemeInfo {
  nombre: string;
  archivo: string;
  cantidad: number;
  ejemplos: string[];
}

export interface DashboardData {
  metricas: Record<string, number>;
  total: number;
  porcentajes: Record<string, number>;
}

export interface TopItem {
  pregunta: string;
  count: number;
}

export interface KnowledgeRequest {
  pregunta: string;
  respuesta: string;
  tema: string;
}

export interface LearnTopicData {
  tema: string;
  cantidad: number;
  preguntas: string[];
}

export interface ChatMessage {
  emisor: 'usuario' | 'bot';
  texto: string;
  meta?: string;
  fuente?: string;
}

export interface Conversation {
  id: string;
  title: string;
  messages: ChatMessage[];
  createdAt: number;
  updatedAt: number;
}
