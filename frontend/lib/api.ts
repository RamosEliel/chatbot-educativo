const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

async function apiFetch(path: string, options?: RequestInit) {
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options?.headers || {}),
    },
  });
  if (!res.ok) {
    const err = await res.text().catch(() => "Error");
    throw new Error(err);
  }
  return res.json();
}

// Chat
export async function postChat(pregunta: string) {
  return apiFetch("/api/chat", {
    method: "POST",
    body: JSON.stringify({ pregunta }),
  });
}

// Status
export async function getStatus() {
  return apiFetch("/api/status");
}

// Feedback
export async function postFeedback(payload: {
  pregunta: string;
  respuesta: string;
  calificacion: string;
  comentario?: string;
}) {
  return apiFetch("/api/feedback", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

// Quiz
export async function getQuiz() {
  return apiFetch("/api/quiz");
}

export async function postQuizResponder(pregunta: string, respuesta_usuario: string) {
  return apiFetch("/api/quiz/responder", {
    method: "POST",
    body: JSON.stringify({ pregunta, respuesta_usuario }),
  });
}

// Dashboard
export async function getDashboard() {
  return apiFetch("/api/dashboard");
}

// Top
export async function getTop() {
  return apiFetch("/api/top");
}

// Knowledge
export async function postKnowledge(payload: {
  pregunta: string;
  respuesta: string;
  tema: string;
}) {
  return apiFetch("/api/knowledge", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

// Learn
export async function getLearnTopic(tema: string) {
  return apiFetch(`/api/learn/${encodeURIComponent(tema)}`);
}

export async function postLearnResponder(pregunta: string, respuesta_usuario: string) {
  return apiFetch("/api/learn/responder", {
    method: "POST",
    body: JSON.stringify({ pregunta, respuesta_usuario }),
  });
}
