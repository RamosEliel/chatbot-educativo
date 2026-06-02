"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  GraduationCap,
  Play,
  ArrowRight,
  RotateCcw,
  CheckCircle,
  AlertCircle,
  XCircle,
  ChevronLeft,
} from "lucide-react";
import AppShell from "@/components/AppShell";
import { getStatus, getLearnTopic, postLearnResponder } from "@/lib/api";
import type { QuizResponse, ThemeInfo } from "@/lib/types";

export default function AprenderPage() {
  const [temas, setTemas] = useState<ThemeInfo[]>([]);
  const [selectedTema, setSelectedTema] = useState("");
  const [preguntas, setPreguntas] = useState<string[]>([]);
  const [indice, setIndice] = useState(0);
  const [respuesta, setRespuesta] = useState("");
  const [resultado, setResultado] = useState<QuizResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [activo, setActivo] = useState(false);

  useEffect(() => {
    getStatus()
      .then((data) => setTemas(data.temas || []))
      .catch(() => {});
  }, []);

  const iniciar = useCallback(async () => {
    if (!selectedTema) return;
    setLoading(true);
    try {
      const data = await getLearnTopic(selectedTema);
      setPreguntas(data.preguntas);
      setIndice(0);
      setRespuesta("");
      setResultado(null);
      setActivo(true);
    } catch {
      alert("No se pudo cargar el tema.");
    } finally {
      setLoading(false);
    }
  }, [selectedTema]);

  const enviarRespuesta = useCallback(async () => {
    const texto = respuesta.trim();
    if (!texto) return;
    const pregunta = preguntas[indice];
    setLoading(true);
    try {
      const data = await postLearnResponder(pregunta, texto);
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
  }, [indice, preguntas, respuesta]);

  const siguiente = () => {
    setIndice((prev) => prev + 1);
    setRespuesta("");
    setResultado(null);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (resultado) {
        siguiente();
      } else {
        enviarRespuesta();
      }
    }
  };

  const estadoIcon = {
    correcto: <CheckCircle className="w-5 h-5 text-emerald-500" />,
    incompleto: <AlertCircle className="w-5 h-5 text-amber-500" />,
    incorrecto: <XCircle className="w-5 h-5 text-rose-500" />,
  };

  const estadoBg = {
    correcto: "bg-emerald-50 border-emerald-200 text-emerald-800",
    incompleto: "bg-amber-50 border-amber-200 text-amber-800",
    incorrecto: "bg-rose-50 border-rose-200 text-rose-800",
  };

  const progreso = preguntas.length > 0 ? ((indice + (resultado ? 1 : 0)) / preguntas.length) * 100 : 0;

  return (
    <AppShell>
      <div className="max-w-2xl mx-auto px-6 py-8">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center shadow-md">
            <GraduationCap className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Aprender</h1>
            <p className="text-sm text-slate-500">Practica tema por tema con preguntas guiadas</p>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {!activo ? (
            <motion.div
              key="inicio"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="bg-white rounded-xl border border-slate-200 p-8 shadow-sm"
            >
              <label className="block text-sm font-medium text-slate-700 mb-2">Selecciona un tema</label>
              <select
                value={selectedTema}
                onChange={(e) => setSelectedTema(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all mb-4"
              >
                <option value="">Selecciona un tema...</option>
                {temas.map((t) => (
                  <option key={t.archivo} value={t.archivo.replace(".txt", "")}>
                    {t.nombre}
                  </option>
                ))}
              </select>
              <button
                onClick={iniciar}
                disabled={loading || !selectedTema}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-primary-600 to-primary-500 text-white font-medium shadow-md hover:shadow-lg transition-all disabled:opacity-50"
              >
                {loading ? (
                  <RotateCcw className="w-4 h-4 animate-spin" />
                ) : (
                  <Play className="w-4 h-4" />
                )}
                Iniciar sesión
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
              {/* Progreso */}
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setActivo(false)}
                  className="p-2 rounded-lg hover:bg-slate-100 text-slate-500 transition-colors"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <div className="flex-1">
                  <div className="flex justify-between text-xs text-slate-500 mb-1">
                    <span>Progreso</span>
                    <span>
                      {indice + 1} de {preguntas.length}
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${progreso}%` }}
                      transition={{ duration: 0.4 }}
                      className="h-full rounded-full bg-gradient-to-r from-primary-500 to-secondary-500"
                    />
                  </div>
                </div>
              </div>

              {indice >= preguntas.length ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-white rounded-xl border border-slate-200 p-8 text-center shadow-sm"
                >
                  <CheckCircle className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
                  <h2 className="text-xl font-bold text-slate-800 mb-1">¡Completado!</h2>
                  <p className="text-slate-500 mb-4">Has terminado todas las preguntas de este tema.</p>
                  <button
                    onClick={() => setActivo(false)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary-50 text-primary-700 font-medium hover:bg-primary-100 transition-all"
                  >
                    <RotateCcw className="w-4 h-4" />
                    Elegir otro tema
                  </button>
                </motion.div>
              ) : (
                <>
                  <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
                    <span className="text-xs font-semibold text-primary-600 uppercase tracking-wider">Pregunta {indice + 1}</span>
                    <p className="mt-2 text-lg text-slate-800 font-medium leading-relaxed">{preguntas[indice]}</p>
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
                        onClick={siguiente}
                        className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-white/60 hover:bg-white border border-current/20 text-sm font-medium transition-all"
                      >
                        <ArrowRight className="w-4 h-4" />
                        Siguiente
                      </button>
                    </motion.div>
                  )}
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </AppShell>
  );
}
