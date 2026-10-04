import React from "react";

const Menu = ({ item, onUpdate, onItemUnavailable }) => {
  const isAvailable = item.isAvailable !== false;

  const handleClick = () => {
    if (!isAvailable) {
      if (onItemUnavailable) {
        onItemUnavailable(item.name);
      }
      return;
    }
    onUpdate(item, 1);
  };

  return (
    <div
      className={`bg-white p-3.5 sm:p-4 rounded-2xl shadow-xs border transition-all flex flex-col justify-between relative ${
        isAvailable
          ? "border-slate-100 hover:shadow-md hover:border-orange-200 cursor-pointer group active:scale-[0.98]"
          : "border-slate-200 bg-slate-50/60 opacity-60 cursor-not-allowed"
      }`}
      onClick={handleClick}
    >
      <div>
        <div className="overflow-hidden rounded-xl mb-3 h-40 sm:h-48 relative bg-slate-100">
          <img
            src={item.image}
            alt={item.name}
            loading="lazy"
            className={`w-full h-full object-cover transition-transform duration-300 ${
              isAvailable ? "group-hover:scale-105" : "grayscale"
            }`}
          />
          <div className="absolute top-2 right-2 bg-white/95 backdrop-blur px-2.5 py-1 rounded-lg text-xs font-bold text-slate-800 shadow-sm border border-slate-100">
            {item.price}
          </div>
          {!isAvailable && (
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-[1px] flex flex-col items-center justify-center text-white">
              <span className="bg-rose-600 text-white font-extrabold text-[11px] px-2.5 py-1 rounded-full uppercase tracking-wider shadow-md">
                Sold Out
              </span>
            </div>
          )}
        </div>
        <h3
          className={`font-semibold text-sm sm:text-base truncate transition-colors ${
            isAvailable
              ? "text-slate-800 group-hover:text-orange-600"
              : "text-slate-500"
          }`}
        >
          {item.name}
        </h3>
        <div className="flex items-center justify-between mt-1">
          <p className="text-xs text-slate-400 font-medium">{item.category}</p>
          {!isAvailable && (
            <span className="text-[10px] font-bold text-rose-500">
              Unavailable
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default Menu;
