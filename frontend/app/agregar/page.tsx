"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { PlusCircle, CheckCircle, AlertCircle, Loader2, Save } from "lucide-react";
import AppShell from "@/components/AppShell";
import { getStatus, postKnowledge } from "@/lib/api";
import type { ThemeInfo } from "@/lib/types";

export default function AgregarPage() {
  const [temas, setTemas] = useState<ThemeInfo[]>([]);
  const [pregunta, setPregunta] = useState("");
  const [respuesta, setRespuesta] = useState("");
  const [tema, setTema] = useState("");
  const [loading, setLoading] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const [tipoMensaje, setTipoMensaje] = useState<"ok" | "error">("ok");

  useEffect(() => {
    getStatus()
      .then((d) => setTemas(d.temas || []))
      .catch(() => {});
  }, []);

  async function guardar() {
    if (!pregunta.trim() || !respuesta.trim() || !tema) {
      setMensaje("Completa todos los campos.");
      setTipoMensaje("error");
      return;
    }
    setLoading(true);
    setMensaje("");
    try {
      await postKnowledge({ pregunta, respuesta, tema });
      setMensaje("Conocimiento agregado correctamente.");
      setTipoMensaje("ok");
      setPregunta("");
      setRespuesta("");
      setTema("");
    } catch {
      setMensaje("Error de comunicación.");
      setTipoMensaje("error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AppShell>
      <div className="max-w-xl mx-auto px-6 py-8">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center shadow-md">
            <PlusCircle className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Agregar conocimiento</h1>
            <p className="text-sm text-slate-500">Añade nuevas preguntas y respuestas a la base de datos</p>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-5"
        >
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Pregunta</label>
            <input
              type="text"
              value={pregunta}
              onChange={(e) => setPregunta(e.target.value)}
              placeholder="Escribe la pregunta"
              className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Respuesta</label>
            <textarea
              value={respuesta}
              onChange={(e) => setRespuesta(e.target.value)}
              placeholder="Escribe la respuesta"
              rows={4}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Tema</label>
            <select
              value={tema}
              onChange={(e) => setTema(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
            >
              <option value="">Selecciona un tema...</option>
              {temas.map((t) => (
                <option key={t.archivo} value={t.archivo.replace(".txt", "")}>
                  {t.nombre}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={guardar}
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-primary-600 to-primary-500 text-white font-medium shadow-md hover:shadow-lg transition-all disabled:opacity-50"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            Guardar
          </button>

          {mensaje && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex items-center gap-2 text-sm font-medium ${
                tipoMensaje === "ok" ? "text-emerald-600" : "text-rose-600"
              }`}
            >
              {tipoMensaje === "ok" ? (
                <CheckCircle className="w-4 h-4" />
              ) : (
                <AlertCircle className="w-4 h-4" />
              )}
              {mensaje}
            </motion.div>
          )}
        </motion.div>
      </div>
    </AppShell>
  );
}
