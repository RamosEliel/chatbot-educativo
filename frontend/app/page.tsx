"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Sparkles, Globe } from "lucide-react";
import AppShell from "@/components/AppShell";
import ChatMessage from "@/components/ChatMessage";
import FeedbackBar from "@/components/FeedbackBar";
import { postChat } from "@/lib/api";
import type { ChatMessage as ChatMessageType } from "@/lib/types";

const HISTORIAL_KEY = "chatbot_historial";
const MAX_HISTORIAL = 50;

export default function ChatPage() {
  const [messages, setMessages] = useState<ChatMessageType[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  // Load history on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(HISTORIAL_KEY);
      if (raw) {
        const data = JSON.parse(raw) as ChatMessageType[];
        if (Array.isArray(data)) {
          setMessages(data.filter((m) => m && typeof m.emisor === "string" && typeof m.texto === "string"));
        }
      }
    } catch {
      localStorage.removeItem(HISTORIAL_KEY);
    }
  }, []);

  // Save history whenever messages change
  useEffect(() => {
    const toSave = messages.slice(-MAX_HISTORIAL);
    localStorage.setItem(HISTORIAL_KEY, JSON.stringify(toSave));
  }, [messages]);

  // Scroll to bottom
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const enviarPregunta = useCallback(async () => {
    const texto = input.trim();
    if (!texto || loading) return;

    setInput("");
    setLoading(true);
    const userMsg: ChatMessageType = { emisor: "usuario", texto };
    setMessages((prev) => [...prev, userMsg]);

    try {
      const data = await postChat(texto);
      const botMsg: ChatMessageType = {
        emisor: "bot",
        texto: data.respuesta || "Error al obtener respuesta.",
        meta: data.tipo,
        fuente: data.fuente,
      };
      setMessages((prev) => [...prev, botMsg]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { emisor: "bot", texto: "Error al comunicarse con el servidor." },
      ]);
    } finally {
      setLoading(false);
    }
  }, [input, loading]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      enviarPregunta();
    }
  };

  return (
    <AppShell>
      <div className="flex flex-col h-full max-w-4xl mx-auto">
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-200 bg-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center shadow-md">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-800">Chat</h1>
              <p className="text-sm text-slate-500">Haz preguntas sobre cualquier tema disponible</p>
            </div>
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-4">
          {messages.length === 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center py-16"
            >
              <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-primary-100 to-secondary-100 flex items-center justify-center">
                <Sparkles className="w-8 h-8 text-primary-600" />
              </div>
              <h2 className="text-lg font-semibold text-slate-700 mb-1">Bienvenido al Chatbot Lookup</h2>
              <p className="text-sm text-slate-500 max-w-sm mx-auto">
                Escribe una pregunta sobre Python, redes, inteligencia artificial, aritmética o música.
                También puedes hacer cálculos matemáticos.
              </p>
            </motion.div>
          )}

          <AnimatePresence>
            {messages.map((msg, idx) => (
              <div key={idx} className="space-y-1">
                <ChatMessage emisor={msg.emisor} texto={msg.texto} />
                {msg.emisor === "bot" && msg.meta === "web" && msg.fuente && (
                  <div className="flex items-center gap-2 ml-11">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-orange-50 text-orange-600 text-xs font-medium border border-orange-100">
                      <Globe className="w-3 h-3" />
                      Web
                    </span>
                    <a
                      href={msg.fuente}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-slate-500 hover:text-primary-600 hover:underline truncate max-w-[200px]"
                    >
                      {msg.fuente}
                    </a>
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
          </AnimatePresence>

          {loading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex gap-3"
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
        <div className="px-6 py-4 border-t border-slate-200 bg-white">
          <div className="flex gap-3">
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
    </AppShell>
  );
}
