"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { postFeedback } from "@/lib/api";
import { ThumbsUp, ThumbsDown } from "lucide-react";

interface FeedbackBarProps {
  pregunta: string;
  respuesta: string;
  onSubmitted?: () => void;
}

export default function FeedbackBar({ pregunta, respuesta, onSubmitted }: FeedbackBarProps) {
  const [submitted, setSubmitted] = useState(false);

  async function enviarFeedback(calificacion: string) {
    try {
      await postFeedback({
        pregunta,
        respuesta,
        calificacion,
        comentario: "",
      });
    } catch {
      // Silenciar errores de feedback
    }
    setSubmitted(true);
    onSubmitted?.();
  }

  if (submitted) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-center gap-2 ml-11"
    >
      <span className="text-xs text-slate-400">¿Te resultó útil?</span>
      <button
        onClick={() => enviarFeedback("positivo")}
        className="p-1.5 rounded-md hover:bg-emerald-50 text-slate-400 hover:text-emerald-600 transition-colors"
        title="Útil"
      >
        <ThumbsUp className="w-4 h-4" />
      </button>
      <button
        onClick={() => enviarFeedback("negativo")}
        className="p-1.5 rounded-md hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition-colors"
        title="No útil"
      >
        <ThumbsDown className="w-4 h-4" />
      </button>
    </motion.div>
  );
}
