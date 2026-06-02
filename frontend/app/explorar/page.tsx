"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { BookOpen, Loader2 } from "lucide-react";
import AppShell from "@/components/AppShell";
import ThemeCard from "@/components/ThemeCard";
import ThemeModal from "@/components/ThemeModal";
import { getStatus } from "@/lib/api";
import type { ThemeInfo } from "@/lib/types";

export default function ExplorarPage() {
  const [temas, setTemas] = useState<ThemeInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalTema, setModalTema] = useState<string | null>(null);
  const [modalNombre, setModalNombre] = useState("");

  useEffect(() => {
    getStatus()
      .then((data) => {
        setTemas(data.temas || []);
        setLoading(false);
      })
      .catch(() => {
        setError("Error al cargar los temas.");
        setLoading(false);
      });
  }, []);

  function abrirModal(tema: ThemeInfo) {
    setModalTema(tema.archivo.replace(".txt", ""));
    setModalNombre(tema.nombre);
  }

  function cerrarModal() {
    setModalTema(null);
    setModalNombre("");
  }

  return (
    <AppShell>
      <div className="max-w-5xl mx-auto px-6 py-8">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center shadow-md">
            <BookOpen className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Explorar temas</h1>
            <p className="text-sm text-slate-500">Haz clic en un tema para ver todas sus preguntas</p>
          </div>
        </div>

        {loading && (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-primary-500 animate-spin" />
          </div>
        )}

        {error && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12 text-rose-500"
          >
            {error}
          </motion.div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {temas.map((tema, idx) => (
            <ThemeCard
              key={tema.archivo}
              tema={tema}
              index={idx}
              onClick={() => abrirModal(tema)}
            />
          ))}
        </div>
      </div>

      <ThemeModal
        temaKey={modalTema}
        temaNombre={modalNombre}
        onClose={cerrarModal}
      />
    </AppShell>
  );
}
