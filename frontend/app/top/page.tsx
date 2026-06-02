"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { TrendingUp, Loader2, Hash } from "lucide-react";
import AppShell from "@/components/AppShell";
import { getTop } from "@/lib/api";

interface TopItem {
  pregunta: string;
  count: number;
}

export default function TopPage() {
  const [items, setItems] = useState<TopItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getTop()
      .then((d) => {
        setItems(d.top_preguntas || []);
        setLoading(false);
      })
      .catch(() => {
        setError("Error al cargar ranking.");
        setLoading(false);
      });
  }, []);

  return (
    <AppShell>
      <div className="max-w-2xl mx-auto px-6 py-8">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center shadow-md">
            <TrendingUp className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Top consultas</h1>
            <p className="text-sm text-slate-500">Las preguntas más frecuentes</p>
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

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          {items.length === 0 && !loading && (
            <div className="text-center py-12 text-slate-400">Aún no hay consultas registradas.</div>
          )}
          <ul>
            {items.map((item, idx) => (
              <motion.li
                key={item.pregunta}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="flex items-center gap-4 px-5 py-4 border-b border-slate-100 last:border-b-0 hover:bg-slate-50 transition-colors"
              >
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-100 to-secondary-100 flex items-center justify-center flex-shrink-0">
                  <span className="text-xs font-bold text-primary-700">{idx + 1}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-800 truncate">{item.pregunta}</p>
                </div>
                <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full">
                  <Hash className="w-3 h-3" />
                  {item.count}
                </div>
              </motion.li>
            ))}
          </ul>
        </div>
      </div>
    </AppShell>
  );
}
