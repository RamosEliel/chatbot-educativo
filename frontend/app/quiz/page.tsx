"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { HelpCircle, Play, ArrowRight, RotateCcw, CheckCircle, AlertCircle, XCircle } from "lucide-react";
import AppShell from "@/components/AppShell";
import { getQuiz, postQuizResponder } from "@/lib/api";
import type { QuizResponse } from "@/lib/types";

export default function QuizPage() {
  const [pregunta, setPregunta] = useState("");
  const [respuesta, setRespuesta] = useState("");
  const [resultado, setResultado] = useState<QuizResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [activo, setActivo] = useState(false);

  const iniciarQuiz = useCallback(async () => {
    setLoading(true);
    setResultado(null);
    setRespuesta("");
    try {
      const data = await getQuiz();
      setPregunta(data.pregunta);
      setActivo(true);
    } catch {
      alert("No se pudo iniciar el quiz.");
    } finally {
      setLoading(false);
    }
  }, []);

  const enviarRespuesta = useCallback(async () => {
    const texto = respuesta.trim();
    if (!texto) return;
    setLoading(true);
    try {
      const data = await postQuizResponder(pregunta, texto);
      setResultado(data);
    } catch {
      setResultado({
        estado: "incorrecto",
        similitud: 0,
        respuesta_correcta: "Error al evaluar.",
      });
    } finally {
      setLoading(false);
    }
  }, [pregunta, respuesta]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (resultado) {
        iniciarQuiz();
      } else {
        enviarRespuesta();
      }
    }
  };

  const estadoIcon = {
    correcto: <CheckCircle className="w-6 h-6 text-emerald-500" />,
    incompleto: <AlertCircle className="w-6 h-6 text-amber-500" />,
    incorrecto: <XCircle className="w-6 h-6 text-rose-500" />,
  };

  const estadoBg = {
    correcto: "bg-emerald-50 border-emerald-200 text-emerald-800",
    incompleto: "bg-amber-50 border-amber-200 text-amber-800",
    incorrecto: "bg-rose-50 border-rose-200 text-rose-800",
  };

  return (
    <AppShell>
      <div className="max-w-2xl mx-auto px-6 py-8">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center shadow-md">
            <HelpCircle className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Modo Quiz</h1>
            <p className="text-sm text-slate-500">Prueba tus conocimiones respondiendo preguntas aleatorias</p>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {!activo ? (
            <motion.div
              key="inicio"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="bg-white rounded-xl border border-slate-200 p-8 text-center shadow-sm"
            >
              <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-primary-100 to-secondary-100 flex items-center justify-center">
                <HelpCircle className="w-8 h-8 text-primary-600" />
              </div>
              <p className="text-slate-600 mb-6 max-w-sm mx-auto">
                El bot seleccionará una pregunta aleatoria de la base de datos. Escribe tu respuesta y recibe retroalimentación inmediata.
              </p>
              <button
                onClick={iniciarQuiz}
                disabled={loading}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-primary-600 to-primary-500 text-white font-medium shadow-md hover:shadow-lg transition-all disabled:opacity-50"
              >
                {loading ? (
                  <RotateCcw className="w-4 h-4 animate-spin" />
                ) : (
                  <Play className="w-4 h-4" />
                )}
                Iniciar quiz
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="activo"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-5"
            >
              <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
                <span className="text-xs font-semibold text-primary-600 uppercase tracking-wider">Pregunta</span>
                <p className="mt-2 text-lg text-slate-800 font-medium leading-relaxed">{pregunta}</p>
              </div>

              <textarea
                value={respuesta}
                onChange={(e) => setRespuesta(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Escribe tu respuesta aquí..."
                rows={3}
                disabled={!!resultado}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all resize-none disabled:bg-slate-100"
              />

              {!resultado ? (
                <button
                  onClick={enviarRespuesta}
                  disabled={loading || !respuesta.trim()}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-primary-600 to-primary-500 text-white font-medium shadow-md hover:shadow-lg transition-all disabled:opacity-50"
                >
                  {loading ? (
                    <RotateCcw className="w-4 h-4 animate-spin" />
                  ) : (
                    <ArrowRight className="w-4 h-4" />
                  )}
                  Enviar respuesta
                </button>
              ) : (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`rounded-xl border p-5 ${estadoBg[resultado.estado]}`}
                >
                  <div className="flex items-center gap-2 mb-3">
                    {estadoIcon[resultado.estado]}
                    <span className="font-semibold capitalize">{resultado.estado}</span>
                    <span className="text-sm opacity-75">({Math.round(resultado.similitud * 100)}% similitud)</span>
                  </div>
                  <p className="text-sm mb-1 opacity-90">Respuesta correcta:</p>
                  <p className="font-medium">{resultado.respuesta_correcta}</p>

                  <button
                    onClick={iniciarQuiz}
                    className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-white/60 hover:bg-white border border-current/20 text-sm font-medium transition-all"
                  >
                    <RotateCcw className="w-4 h-4" />
                    Siguiente pregunta
                  </button>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </AppShell>
  );
}
