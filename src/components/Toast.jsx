import React, { useEffect } from "react";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";

const Toast = ({ message, type = "info", onClose, duration = 3000 }) => {
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => {
      onClose();
    }, duration);
    return () => clearTimeout(timer);
  }, [message, duration, onClose]);

  if (!message) return null;

  const typeStyles = {
    success: "bg-slate-900 text-white border-emerald-500",
    warning: "bg-slate-900 text-white border-amber-500",
    info: "bg-slate-900 text-white border-blue-500",
    error: "bg-slate-900 text-white border-rose-500",
  };

  const icons = {
    success: <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />,
    warning: <AlertCircle size={16} className="text-amber-400 shrink-0" />,
    info: <Info size={16} className="text-blue-400 shrink-0" />,
    error: <AlertCircle size={16} className="text-rose-400 shrink-0" />,
  };

  return (
    <div className="fixed bottom-16 sm:bottom-6 right-4 sm:right-6 z-50 animate-in fade-in slide-in-from-bottom-3 duration-200">
      <div
        className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl border-l-4 shadow-xl text-xs font-semibold max-w-sm ${typeStyles[type] || typeStyles.info}`}
      >
        {icons[type] || icons.info}
        <span className="flex-1">{message}</span>
        <button
          onClick={onClose}
          className="text-slate-400 hover:text-white transition-colors p-0.5 cursor-pointer"
        >
          <X size={14} />
        </button>
      </div>
    </div>
  );
};

export default Toast;
