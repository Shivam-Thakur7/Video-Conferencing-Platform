"use client";

import React, { useCallback, useState } from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";

export interface ToastMessage {
  id: string;
  type: "success" | "error" | "info";
  text: string;
}

export function useToast() {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (text: string, type: ToastMessage["type"] = "success") => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, type, text }]);
      setTimeout(() => dismiss(id), 3400);
    },
    [dismiss]
  );

  return { toasts, pushToast, dismiss };
}

export function ToastContainer({
  toasts,
  onDismiss,
  position = "bottom-right",
}: {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
  position?: "bottom-right" | "top-center";
}) {
  if (toasts.length === 0) return null;

  const posClass =
    position === "top-center"
      ? "top-16 left-1/2 -translate-x-1/2"
      : "bottom-5 right-5";

  return (
    <div className={`fixed ${posClass} z-[100] flex flex-col gap-2 max-w-sm`}>
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-lg border text-[13px] font-medium animate-modal-pop ${
            t.type === "error"
              ? "bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]"
              : t.type === "info"
              ? "bg-[#1E1F24] border-white/10 text-white"
              : "bg-white border-[#D1E3FF] text-[#00053D]"
          }`}
        >
          {t.type === "error" ? (
            <AlertCircle className="w-4 h-4 text-[#E02828] shrink-0" />
          ) : t.type === "info" ? (
            <Info className="w-4 h-4 text-[#0B5CFF] shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0" />
          )}
          <span className="flex-1">{t.text}</span>
          <button
            type="button"
            onClick={() => onDismiss(t.id)}
            className="opacity-60 hover:opacity-100"
            aria-label="Dismiss notification"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
