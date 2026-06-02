import type { Conversation, ChatMessage } from "./types";

const CONVERSATIONS_KEY = "chatbot_conversations";
const ACTIVE_ID_KEY = "chatbot_active_conversation_id";
const MAX_CONVERSATIONS = 50;
const MAX_MESSAGES = 100;

function now() {
  return Date.now();
}

function generateId() {
  return `${now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function generateTitle(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) return "Nueva conversación";
  if (trimmed.length <= 35) return trimmed;
  return trimmed.slice(0, 35) + "…";
}

// ---------- Load / Save ----------

export function loadConversations(): Conversation[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(CONVERSATIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Conversation[];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (c) => c && typeof c.id === "string" && Array.isArray(c.messages)
    );
  } catch {
    return [];
  }
}

export function saveConversations(conversations: Conversation[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(CONVERSATIONS_KEY, JSON.stringify(conversations));
  } catch {
    // Storage full — silently ignore
  }
}

// ---------- Active ID ----------

export function getActiveConversationId(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return localStorage.getItem(ACTIVE_ID_KEY);
  } catch {
    return null;
  }
}

export function setActiveConversationId(id: string | null) {
  if (typeof window === "undefined") return;
  if (id) {
    localStorage.setItem(ACTIVE_ID_KEY, id);
  } else {
    localStorage.removeItem(ACTIVE_ID_KEY);
  }
}

// ---------- CRUD ----------

export function createConversation(initialMessages: ChatMessage[] = []): Conversation {
  const conv: Conversation = {
    id: generateId(),
    title: "Nueva conversación",
    messages: initialMessages.slice(-MAX_MESSAGES),
    createdAt: now(),
    updatedAt: now(),
  };

  // Auto-title from first user message
  const firstUser = initialMessages.find((m) => m.emisor === "usuario");
  if (firstUser) {
    conv.title = generateTitle(firstUser.texto);
  }

  return conv;
}

export function addConversation(
  conversations: Conversation[],
  conv: Conversation
): Conversation[] {
  const next = [conv, ...conversations];
  if (next.length > MAX_CONVERSATIONS) {
    next.pop(); // remove oldest
  }
  return next;
}

export function updateConversation(
  conversations: Conversation[],
  id: string,
  updater: (conv: Conversation) => Conversation
): Conversation[] {
  return conversations.map((c) => (c.id === id ? updater(c) : c));
}

export function deleteConversation(
  conversations: Conversation[],
  id: string
): Conversation[] {
  return conversations.filter((c) => c.id !== id);
}

export function addMessageToConversation(
  conversations: Conversation[],
  id: string,
  message: ChatMessage
): Conversation[] {
  return conversations.map((c) => {
    if (c.id !== id) return c;
    const messages = [...c.messages, message].slice(-MAX_MESSAGES);
    const title =
      c.title === "Nueva conversación" && message.emisor === "usuario"
        ? generateTitle(message.texto)
        : c.title;
    return { ...c, messages, title, updatedAt: now() };
  });
}

export function renameConversation(
  conversations: Conversation[],
  id: string,
  newTitle: string
): Conversation[] {
  return conversations.map((c) =>
    c.id === id ? { ...c, title: newTitle.trim() || "Sin título" } : c
  );
}
