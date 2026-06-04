"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Sparkles, Menu, Trash2 } from "lucide-react";
import ChatMessage from "@/components/ChatMessage";
import ChatSidebar from "@/components/ChatSidebar";
import FeedbackBar from "@/components/FeedbackBar";
import { postChat } from "@/lib/api";
import type { ChatMessage as ChatMessageType, Conversation } from "@/lib/types";
import {
  loadConversations,
  saveConversations,
  getActiveConversationId,
  setActiveConversationId,
  createConversation,
  addConversation,
  updateConversation,
  deleteConversation,
  addMessageToConversation,
  renameConversation,
} from "@/lib/chat-storage";

export default function ChatPage() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  // Load from localStorage on mount
  useEffect(() => {
    const stored = loadConversations();
    const storedActive = getActiveConversationId();

    if (stored.length > 0) {
      setConversations(stored);
      const exists = stored.find((c) => c.id === storedActive);
      setActiveId(exists ? storedActive : stored[0].id);
    } else {
      // Create first empty conversation
      const first = createConversation();
      setConversations([first]);
      setActiveId(first.id);
      setActiveConversationId(first.id);
    }
  }, []);

  // Save to localStorage whenever conversations change
  useEffect(() => {
    if (conversations.length > 0) {
      saveConversations(conversations);
    }
  }, [conversations]);

  // Save activeId
  useEffect(() => {
    if (activeId) {
      setActiveConversationId(activeId);
    }
  }, [activeId]);

  // Scroll to bottom on messages change
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [conversations, activeId]);

  const activeConversation = conversations.find((c) => c.id === activeId);
  const messages = activeConversation?.messages ?? [];

  const handleNewConversation = useCallback(() => {
    const conv = createConversation();
    setConversations((prev) => addConversation(prev, conv));
    setActiveId(conv.id);
  }, []);

  const handleSelectConversation = useCallback((id: string) => {
    setActiveId(id);
  }, []);

  const handleDeleteConversation = useCallback((id: string) => {
    if (confirmDelete === id) {
      setConversations((prev) => {
        const next = deleteConversation(prev, id);
        if (next.length === 0) {
          const empty = createConversation();
          setActiveId(empty.id);
          return [empty];
        }
        if (activeId === id) {
          setActiveId(next[0].id);
        }
        return next;
      });
      setConfirmDelete(null);
    } else {
      setConfirmDelete(id);
      setTimeout(() => setConfirmDelete((curr) => (curr === id ? null : curr)), 2000);
    }
  }, [activeId, confirmDelete]);

  const handleRenameConversation = useCallback((id: string, title: string) => {
    setConversations((prev) => renameConversation(prev, id, title));
  }, []);

  const enviarPregunta = useCallback(async () => {
    const texto = input.trim();
    if (!texto || loading || !activeId) return;

    setInput("");
    setLoading(true);

    // Add user message
    const userMsg: ChatMessageType = { emisor: "usuario", texto };
    setConversations((prev) => addMessageToConversation(prev, activeId, userMsg));

    try {
      const data = await postChat(texto);
      const botMsg: ChatMessageType = {
        emisor: "bot",
        texto: data.respuesta || "Error al obtener respuesta.",
        meta: data.tipo,
      };
      setConversations((prev) => addMessageToConversation(prev, activeId, botMsg));
    } catch {
      const errorMsg: ChatMessageType = {
        emisor: "bot",
        texto: "Error al comunicarse con el servidor.",
      };
      setConversations((prev) => addMessageToConversation(prev, activeId, errorMsg));
    } finally {
      setLoading(false);
    }
  }, [input, loading, activeId]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      enviarPregunta();
    }
  };

  return (
    <div className="flex h-screen bg-slate-50">
      <ChatSidebar
        conversations={conversations}
        activeId={activeId}
        onSelect={handleSelectConversation}
        onNew={handleNewConversation}
        onDelete={handleDeleteConversation}
        onRename={handleRenameConversation}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="flex-1 flex flex-col h-full">
        {/* Header */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-200 bg-white md:px-6">
          <button
            onClick={() => setSidebarOpen(true)}
            className="md:hidden p-2 rounded-lg hover:bg-slate-100 text-slate-600"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center shadow-sm">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <div>
              <h1 className="text-base font-bold text-slate-800">Chat</h1>
              <p className="text-xs text-slate-500 hidden sm:block">
                {messages.length > 0
                  ? `${messages.length} mensajes`
                  : "Nueva conversación"}
              </p>
            </div>
          </div>

          <div className="ml-auto flex items-center gap-2">
            {activeConversation && messages.length > 0 && (
              <button
                onClick={() => {
                  const id = activeConversation.id;
                  if (confirmDelete === id) {
                    handleDeleteConversation(id);
                  } else {
                    setConfirmDelete(id);
                    setTimeout(() => setConfirmDelete((c) => (c === id ? null : c)), 2000);
                  }
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                  confirmDelete === activeId
                    ? "bg-rose-50 text-rose-700 border-rose-200"
                    : "bg-slate-50 text-slate-500 border-slate-200 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200"
                }`}
              >
                <Trash2 className="w-3.5 h-3.5" />
                {confirmDelete === activeId ? "Confirmar" : "Limpiar"}
              </button>
            )}
            <div className="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-50 text-slate-500 border border-slate-200">
              Embeddings
            </div>
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto px-4 py-4 md:px-6 md:py-6 space-y-4">
          <AnimatePresence mode="wait">
            {messages.length === 0 ? (
              <motion.div
                key="welcome"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="text-center py-16 md:py-24"
              >
                <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-primary-100 to-secondary-100 flex items-center justify-center">
                  <Sparkles className="w-8 h-8 text-primary-600" />
                </div>
                <h2 className="text-lg font-semibold text-slate-700 mb-1">
                  Bienvenido al Chatbot de Aprendizaje
                </h2>
                <p className="text-sm text-slate-500 max-w-sm mx-auto">
                  Escribe una pregunta sobre Python, redes, inteligencia artificial, aritmética o música.
                  También puedes hacer cálculos matemáticos.
                </p>
              </motion.div>
            ) : (
              <motion.div
                key="messages"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-4 max-w-4xl mx-auto"
              >
                {messages.map((msg, idx) => (
                  <div key={idx} className="space-y-1">
                    <ChatMessage emisor={msg.emisor} texto={msg.texto} />
                    {msg.emisor === "bot" && msg.meta === "embedding" && (
                      <div className="flex items-center gap-2 ml-11">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-50 text-blue-600 text-xs font-medium border border-blue-100">
                          Transformer
                        </span>
                      </div>
                    )}
                    {msg.emisor === "bot" && msg.meta !== "matematica" && (
                      <FeedbackBar
                        pregunta={messages[idx - 1]?.texto || ""}
                        respuesta={msg.texto}
                      />
                    )}
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          {loading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex gap-3 max-w-4xl mx-auto"
            >
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-secondary-500 to-secondary-600 flex items-center justify-center flex-shrink-0">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <div className="bg-white border border-slate-200 rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm">
                <div className="flex gap-1.5">
                  <span className="w-2 h-2 bg-slate-300 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                  <span className="w-2 h-2 bg-slate-300 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                  <span className="w-2 h-2 bg-slate-300 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                </div>
              </div>
            </motion.div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Input Area */}
        <div className="px-4 py-3 md:px-6 md:py-4 border-t border-slate-200 bg-white">
          <div className="flex gap-3 max-w-4xl mx-auto">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Escribe tu pregunta..."
              className="flex-1 px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
            />
            <button
              onClick={enviarPregunta}
              disabled={loading || !input.trim()}
              className="px-5 py-3 rounded-xl bg-gradient-to-r from-primary-600 to-primary-500 text-white text-sm font-medium shadow-md hover:shadow-lg hover:from-primary-700 hover:to-primary-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2"
            >
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline">Enviar</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
