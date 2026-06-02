"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { getLearnTopic } from "@/lib/api";
import { X, HelpCircle, Loader2, Hash } from "lucide-react";

interface ThemeModalProps {
  temaKey: string | null;
  temaNombre: string;
  onClose: () => void;
}

export default function ThemeModal({ temaKey, temaNombre, onClose }: ThemeModalProps) {
  const [preguntas, setPreguntas] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!temaKey) {
      setPreguntas([]);
      setError("");
      return;
    }
    setLoading(true);
    getLearnTopic(temaKey)
      .then((data) => {
        setPreguntas(data.preguntas || []);
        setLoading(false);
      })
      .catch(() => {
        setError("Error al cargar las preguntas.");
        setLoading(false);
      });
  }, [temaKey]);

  return (
    <AnimatePresence>
      {temaKey && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.2 }}
            className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[80vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-gradient-to-r from-primary-50 to-secondary-50">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center">
                  <HelpCircle className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-800">{temaNombre}</h2>
                  <p className="text-xs text-slate-500">{preguntas.length} preguntas disponibles</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-lg hover:bg-slate-200/60 text-slate-500 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6">
              {loading && (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="w-8 h-8 text-primary-500 animate-spin" />
                </div>
              )}

              {error && (
                <div className="text-center py-8 text-rose-500">{error}</div>
              )}

              <ul className="space-y-3">
                {preguntas.map((pregunta, idx) => (
                  <motion.li
                    key={idx}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.03 }}
                    className="flex items-start gap-3 p-3 rounded-lg bg-slate-50 hover:bg-primary-50 border border-slate-100 transition-colors"
                  >
                    <div className="w-6 h-6 rounded-md bg-gradient-to-br from-primary-100 to-secondary-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Hash className="w-3.5 h-3.5 text-primary-600" />
                    </div>
                    <p className="text-sm text-slate-700 leading-relaxed">{pregunta}</p>
                  </motion.li>
                ))}
              </ul>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
