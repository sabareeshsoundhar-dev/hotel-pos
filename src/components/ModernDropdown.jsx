import React, { useState, useRef, useEffect } from "react";
import { ChevronDown, Check, Plus } from "lucide-react";

const ModernDropdown = ({
  value,
  onChange,
  options = [],
  icon: LeftIcon,
  iconColor = "text-orange-500",
  customAction,
  placeholder = "Select...",
  className = "",
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  // Normalize options to object format
  const normalizedOptions = options.map((opt) =>
    typeof opt === "string" ? { value: opt, label: opt } : opt
  );

  const selectedOption =
    normalizedOptions.find((opt) => opt.value === value) || {
      value,
      label: value || placeholder,
    };

  return (
    <div className={`relative inline-block text-left ${className}`} ref={dropdownRef}>
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={`w-full flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all cursor-pointer select-none ${isOpen
            ? "bg-white border-orange-400 ring-2 ring-orange-500/15 shadow-sm text-slate-900"
            : "bg-slate-100/90 hover:bg-orange-50 hover:text-orange-600 hover:border-orange-300 border-slate-200 text-slate-800"
          }`}
      >
        <div className="flex items-center gap-2 truncate">
          {LeftIcon && <LeftIcon size={14} className={`${iconColor} shrink-0`} />}
          <span className="truncate max-w-[130px] sm:max-w-[160px]">
            {selectedOption.label}
          </span>
          {selectedOption.hasDot && (
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
          )}
        </div>
        <ChevronDown
          size={13}
          strokeWidth={2.5}
          className={`text-slate-400 transition-transform duration-200 shrink-0 ml-1 ${isOpen ? "rotate-180 text-orange-500" : ""
            }`}
        />
      </button>

      {/* Dropdown Menu Popover */}
      {isOpen && (
        <div className="absolute left-0 mt-1.5 min-w-[200px] w-full bg-white rounded-2xl shadow-xl border border-slate-100 py-1.5 z-50 animate-in fade-in zoom-in-95 duration-100 max-h-64 overflow-y-auto">
          {normalizedOptions.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  onChange(opt.value);
                  setIsOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3 py-2 text-xs font-semibold transition-colors cursor-pointer text-left ${isSelected
                    ? "bg-orange-50 text-orange-700 font-bold"
                    : "text-slate-700 hover:bg-orange-50 hover:text-orange-600"
                  }`}
              >
                <div className="flex items-center gap-2 truncate">
                  {opt.hasDot && (
                    <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                  )}
                  <span className="truncate">{opt.label}</span>
                </div>
                {isSelected && (
                  <Check size={14} className="text-orange-600 shrink-0 ml-2" />
                )}
              </button>
            );
          })}

          {customAction && (
            <div className="pt-1 mt-1 border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  customAction.onSelect();
                }}
                className="w-full flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-orange-600 hover:bg-orange-50 transition-colors cursor-pointer text-left"
              >
                <Plus size={13} />
                <span>{customAction.label}</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ModernDropdown;
