"use client";

import { motion } from "framer-motion";
import { User, Bot } from "lucide-react";

interface ChatMessageProps {
  emisor: "usuario" | "bot";
  texto: string;
}

export default function ChatMessage({ emisor, texto }: ChatMessageProps) {
  const isUser = emisor === "usuario";

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={`flex gap-3 ${isUser ? "flex-row-reverse" : "flex-row"}`}
    >
      <div
        className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
          isUser
            ? "bg-gradient-to-br from-primary-500 to-primary-600"
            : "bg-gradient-to-br from-secondary-500 to-secondary-600"
        }`}
      >
        {isUser ? (
          <User className="w-4 h-4 text-white" />
        ) : (
          <Bot className="w-4 h-4 text-white" />
        )}
      </div>

      <div
        className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm leading-relaxed shadow-sm ${
          isUser
            ? "bg-gradient-to-br from-primary-500 to-primary-600 text-white rounded-tr-sm"
            : "bg-white text-slate-700 border border-slate-200 rounded-tl-sm"
        }`}
      >
        {texto}
      </div>
    </motion.div>
  );
}
