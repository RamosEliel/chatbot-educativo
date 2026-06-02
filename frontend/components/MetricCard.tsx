"use client";

import { motion } from "framer-motion";

interface MetricCardProps {
  clave: string;
  valor: number;
  porcentaje: number;
  index: number;
}

const etiquetas: Record<string, string> = {
  exacta: "Respuestas exactas",
  aproximada_difflib: "Aproximadas (difflib)",
  aproximada_tokens: "Aproximadas (tokens)",
  matematica: "Respuestas matemáticas",
  ninguna: "Sin coincidencia",
};

const colores: Record<string, string> = {
  exacta: "from-emerald-500 to-emerald-600",
  aproximada_difflib: "from-primary-500 to-primary-600",
  aproximada_tokens: "from-secondary-500 to-secondary-600",
  matematica: "from-amber-500 to-amber-600",
  ninguna: "from-rose-500 to-rose-600",
};

export default function MetricCard({ clave, valor, porcentaje, index }: MetricCardProps) {
  const label = etiquetas[clave] || clave;
  const colorClass = colores[clave] || "from-slate-500 to-slate-600";

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08 }}
      className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm"
    >
      <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">{label}</h3>
      <div className="flex items-end gap-2 mb-3">
        <span className="text-3xl font-bold text-slate-800">{valor}</span>
        <span className="text-sm text-slate-500 mb-1">{porcentaje}%</span>
      </div>

      <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${porcentaje}%` }}
          transition={{ duration: 0.8, delay: index * 0.1, ease: "easeOut" }}
          className={`h-full rounded-full bg-gradient-to-r ${colorClass}`}
        />
      </div>
    </motion.div>
  );
}
