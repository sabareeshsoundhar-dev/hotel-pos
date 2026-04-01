import { ChefHat, X } from "lucide-react";
import React from "react";

const OrderHistory = ({ orders, onHistoryClose }) => {
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[80vh] flex flex-col overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
          <h2 className="text-xl font-bold telate-800">Order History</h2>
          <button
            className="rounded-full bg-white border border-slate-200 flex items-center justify-center hover:bg-rose-50 hover:text-rose-500 transition-colors p-2 cursor-pointer"
            onClick={() => onHistoryClose(false)}
          >
            <X size={18} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-6">
          {orders?.lengh === 0 ? (
            <>
              <div className="flex flex-col items-center justify-center h-64 text-slate-400 gap-3">
                <div className="bg-slate-100 rounded-full flex items-center justify-center p-2">
                  <ChefHat size={35} />
                </div>
                <p className="font-medium"> No Order history found</p>
              </div>
            </>
          ) : (
            <div className="grid gap-4">
              {orders?.reverse().map((order, index) => (
                <div
                  key={index}
                  className="bg-white border border-slate-100 rounded-xl p-4 hover:shadow-md transition-shadow"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900">
                          #{order.id}
                        </span>
                        <span className="text-xs px-2 py-1 bg-emerald-100 text-emerald-700 rounded-full font-medium">
                          Completed
                        </span>
                      </div>
                      <p className="text-sm text-slate-500 mt-1">
                        {order.date} {order?.time}
                      </p>
                    </div>
                    <div>
                      <p className="px-3 py-1 rounded-xl bg-slate-300 text-slate-900">
                        {order?.total && order?.total.toFixed(2)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="p-4 bg-slate-50 border-t border-slate-100 text-center text-xs text-slate-400">
          Showing last {orders.length} order(s)
        </div>
      </div>
    </div>
  );
};

export default OrderHistory;
