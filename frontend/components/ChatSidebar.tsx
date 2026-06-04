"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  MessageSquare,
  Plus,
  Trash2,
  X,
  BookOpen,
  HelpCircle,
  GraduationCap,
  BarChart3,
  TrendingUp,
  PlusCircle,
  Pencil,
  Check,
} from "lucide-react";
import type { Conversation } from "@/lib/types";

interface ChatSidebarProps {
  conversations: Conversation[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onNew: () => void;
  onDelete: (id: string) => void;
  onRename: (id: string, title: string) => void;
  isOpen: boolean;
  onClose: () => void;
}

const pageLinks = [
  { href: "/explorar", label: "Explorar", icon: BookOpen },
  { href: "/quiz", label: "Quiz", icon: HelpCircle },
  { href: "/aprender", label: "Aprender", icon: GraduationCap },
  { href: "/dashboard", label: "Dashboard", icon: BarChart3 },
  { href: "/top", label: "Top", icon: TrendingUp },
  { href: "/agregar", label: "Agregar", icon: PlusCircle },
];

function formatDate(ts: number): string {
  const d = new Date(ts);
  const today = new Date();
  const isToday =
    d.getDate() === today.getDate() &&
    d.getMonth() === today.getMonth() &&
    d.getFullYear() === today.getFullYear();
  if (isToday) {
    return d.toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit" });
  }
  return d.toLocaleDateString("es", { day: "numeric", month: "short" });
}

export default function ChatSidebar({
  conversations,
  activeId,
  onSelect,
  onNew,
  onDelete,
  onRename,
  isOpen,
  onClose,
}: ChatSidebarProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");

  function startRename(conv: Conversation) {
    setEditingId(conv.id);
    setEditValue(conv.title);
  }

  function confirmRename(id: string) {
    onRename(id, editValue.trim());
    setEditingId(null);
    setEditValue("");
  }

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-72 bg-white border-r border-slate-200 h-full">
        <div className="p-4 border-b border-slate-100">
          <div className="flex items-center gap-3 mb-4">
            <Link href="/" className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center">
                <MessageSquare className="w-5 h-5 text-white" />
              </div>
              <span className="text-lg font-bold text-slate-800">Chatbot de Aprendizaje</span>
            </Link>
          </div>
          <button
            onClick={onNew}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-gradient-to-r from-primary-600 to-primary-500 text-white text-sm font-medium shadow-sm hover:shadow-md transition-all hover:from-primary-700 hover:to-primary-600"
          >
            <Plus className="w-4 h-4" />
            Nueva conversación
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-2 space-y-0.5">
          {conversations.length === 0 && (
            <p className="text-xs text-slate-400 text-center mt-4 px-4">
              No hay conversaciones. ¡Empieza una nueva!
            </p>
          )}
          {conversations.map((conv) => (
            <div
              key={conv.id}
              onMouseEnter={() => setHoveredId(conv.id)}
              onMouseLeave={() => setHoveredId(null)}
              className={`group relative flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm cursor-pointer transition-all ${
                activeId === conv.id
                  ? "bg-primary-50 text-primary-700 font-medium"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              }`}
              onClick={() => {
                if (editingId !== conv.id) onSelect(conv.id);
              }}
            >
              <MessageSquare
                className={`w-4 h-4 flex-shrink-0 ${
                  activeId === conv.id ? "text-primary-500" : "text-slate-400"
                }`}
              />
              {editingId === conv.id ? (
                <div className="flex-1 flex items-center gap-1">
                  <input
                    autoFocus
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") confirmRename(conv.id);
                      if (e.key === "Escape") setEditingId(null);
                    }}
                    onClick={(e) => e.stopPropagation()}
                    className="flex-1 text-sm px-1.5 py-0.5 rounded border border-primary-300 focus:outline-none focus:ring-1 focus:ring-primary-500 bg-white"
                  />
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      confirmRename(conv.id);
                    }}
                    className="p-1 rounded hover:bg-emerald-100 text-emerald-600"
                  >
                    <Check className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <>
                  <span className="flex-1 truncate">{conv.title}</span>
                  <span className="text-[10px] text-slate-400 flex-shrink-0">
                    {formatDate(conv.updatedAt)}
                  </span>
                  <AnimatePresence>
                    {(hoveredId === conv.id || activeId === conv.id) && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="flex items-center gap-0.5"
                      >
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            startRename(conv);
                          }}
                          className="p-1 rounded hover:bg-slate-200 text-slate-400 hover:text-slate-600"
                          title="Renombrar"
                        >
                          <Pencil className="w-3 h-3" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onDelete(conv.id);
                          }}
                          className="p-1 rounded hover:bg-rose-100 text-slate-400 hover:text-rose-600"
                          title="Eliminar"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </>
              )}
            </div>
          ))}
        </div>

        <div className="p-2 border-t border-slate-100 space-y-0.5">
          {pageLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors"
            >
              <link.icon className="w-4 h-4 text-slate-400" />
              {link.label}
            </Link>
          ))}
        </div>
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="md:hidden fixed inset-0 bg-black/30 z-40"
              onClick={onClose}
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "tween", duration: 0.2 }}
              className="md:hidden fixed top-0 left-0 bottom-0 w-72 bg-white z-50 flex flex-col shadow-xl"
            >
              <div className="p-4 border-b border-slate-100">
                <div className="flex items-center justify-between mb-4">
                  <Link href="/" className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center">
                      <MessageSquare className="w-5 h-5 text-white" />
                    </div>
                    <span className="text-lg font-bold text-slate-800">Chatbot de Aprendizaje</span>
                  </Link>
                  <button onClick={onClose} className="p-2 rounded-lg hover:bg-slate-100">
                    <X className="w-5 h-5 text-slate-500" />
                  </button>
                </div>
                <button
                  onClick={() => {
                    onNew();
                    onClose();
                  }}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-gradient-to-r from-primary-600 to-primary-500 text-white text-sm font-medium shadow-sm"
                >
                  <Plus className="w-4 h-4" />
                  Nueva conversación
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-2 space-y-0.5">
                {conversations.map((conv) => (
                  <div
                    key={conv.id}
                    className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm cursor-pointer transition-all ${
                      activeId === conv.id
                        ? "bg-primary-50 text-primary-700 font-medium"
                        : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                    }`}
                    onClick={() => {
                      onSelect(conv.id);
                      onClose();
                    }}
                  >
                    <MessageSquare
                      className={`w-4 h-4 flex-shrink-0 ${
                        activeId === conv.id ? "text-primary-500" : "text-slate-400"
                      }`}
                    />
                    <span className="flex-1 truncate">{conv.title}</span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDelete(conv.id);
                      }}
                      className="p-1 rounded hover:bg-rose-100 text-slate-400 hover:text-rose-600"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="p-2 border-t border-slate-100 space-y-0.5">
                {pageLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={onClose}
                    className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors"
                  >
                    <link.icon className="w-4 h-4 text-slate-400" />
                    {link.label}
                  </Link>
                ))}
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
