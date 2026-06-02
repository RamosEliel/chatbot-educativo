"use client";

import { motion } from "framer-motion";
import { FileText, ChevronRight, Eye } from "lucide-react";
import type { ThemeInfo } from "@/lib/types";

interface ThemeCardProps {
  tema: ThemeInfo;
  index: number;
  onClick?: () => void;
}

export default function ThemeCard({ tema, index, onClick }: ThemeCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      whileHover={{ y: -4, boxShadow: "0 12px 32px rgba(0,0,0,0.08)" }}
      onClick={onClick}
      className={`bg-white rounded-xl border border-slate-200 p-5 shadow-sm transition-all ${
        onClick ? "cursor-pointer" : ""
      }`}
    >
      <div className="flex items-center gap-3 mb-3">
        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary-100 to-secondary-100 flex items-center justify-center">
          <FileText className="w-5 h-5 text-primary-600" />
        </div>
        <div className="flex-1">
          <h3 className="font-semibold text-slate-800">{tema.nombre}</h3>
          <p className="text-xs text-slate-500">{tema.cantidad} preguntas</p>
        </div>
        {onClick && (
          <div className="p-2 rounded-lg bg-slate-50 text-slate-400 group-hover:text-primary-500 transition-colors">
            <Eye className="w-4 h-4" />
          </div>
        )}
      </div>

      <ul className="space-y-1.5">
        {tema.ejemplos.map((ej, i) => (
          <li key={i} className="flex items-start gap-2 text-sm text-slate-600">
            <ChevronRight className="w-4 h-4 text-primary-400 mt-0.5 flex-shrink-0" />
            <span className="line-clamp-2">{ej}</span>
          </li>
        ))}
      </ul>

      {onClick && (
        <div className="mt-4 pt-3 border-t border-slate-100">
          <span className="text-xs font-medium text-primary-600 flex items-center gap-1.5">
            <Eye className="w-3.5 h-3.5" />
            Ver todas las preguntas
          </span>
        </div>
      )}
    </motion.div>
  );
}
