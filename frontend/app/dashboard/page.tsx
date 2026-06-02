"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { BarChart3, Loader2 } from "lucide-react";
import AppShell from "@/components/AppShell";
import MetricCard from "@/components/MetricCard";
import { getDashboard } from "@/lib/api";
import type { DashboardData } from "@/lib/types";

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getDashboard()
      .then((d) => {
        setData(d);
        setLoading(false);
      })
      .catch(() => {
        setError("Error al cargar métricas.");
        setLoading(false);
      });
  }, []);

  const orden = ["exacta", "aproximada_difflib", "aproximada_tokens", "matematica", "ninguna"];

  return (
    <AppShell>
      <div className="max-w-3xl mx-auto px-6 py-8">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center shadow-md">
            <BarChart3 className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Dashboard</h1>
            <p className="text-sm text-slate-500">Métricas de uso del chatbot</p>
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

        {data && (
          <div className="space-y-4">
            {orden.map((clave, idx) => (
              <MetricCard
                key={clave}
                clave={clave}
                valor={data.metricas[clave] || 0}
                porcentaje={data.porcentajes[clave] || 0}
                index={idx}
              />
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
