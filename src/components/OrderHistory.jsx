import React, { useState } from "react";
import {
  Armchair,
  Banknote,
  ChefHat,
  ChevronDown,
  ChevronUp,
  CreditCard,
  Printer,
  QrCode,
  Search,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { parsePrice } from "../utils/formatters";

const OrderHistory = ({ orders = [], onHistoryClose, onReprintOrder }) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedOrderId, setExpandedOrderId] = useState(null);

  const toggleExpand = (id) => {
    setExpandedOrderId((prev) => (prev === id ? null : id));
  };

  const reversedOrders = [...orders].reverse();

  const filteredOrders = reversedOrders.filter((order) => {
    const term = searchTerm.toLowerCase();
    const matchId = order.id?.toLowerCase().includes(term);
    const matchDate = order.date?.toLowerCase().includes(term);
    const matchTable = order.table?.toLowerCase().includes(term);
    const matchCashier = order.cashier?.toLowerCase().includes(term);
    const matchChair = order.chair?.toString().toLowerCase().includes(term);
    const matchItems = order.items?.some((i) =>
      i.name.toLowerCase().includes(term),
    );
    return (
      matchId ||
      matchDate ||
      matchTable ||
      matchCashier ||
      matchChair ||
      matchItems
    );
  });

  const getPaymentIcon = (method) => {
    switch (method) {
      case "UPI":
        return <QrCode size={13} className="text-blue-600" />;
      case "Card":
        return <CreditCard size={13} className="text-purple-600" />;
      default:
        return <Banknote size={13} className="text-emerald-600" />;
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[85vh] flex flex-col overflow-hidden animate-in fade-in zoom-in duration-200 border border-slate-100">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-800">
              Order History
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Total {orders.length} order{orders.length !== 1 ? "s" : ""} recorded
            </p>
          </div>
          <button
            className="rounded-full bg-white border border-slate-200 flex items-center justify-center hover:bg-rose-50 hover:text-rose-500 hover:border-rose-200 transition-colors p-2 cursor-pointer shadow-xs"
            onClick={() => onHistoryClose(false)}
            title="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* Search Bar */}
        {orders.length > 0 && (
          <div className="px-4 sm:px-5 py-2.5 sm:py-3 border-b border-slate-100 bg-white">
            <div className="relative">
              <Search className="absolute top-2.5 left-3 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                placeholder="Search by Bill #, table, chair, cashier, or items..."
                className="w-full pl-9 pr-4 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-slate-900 transition-all"
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        )}

        {/* Order List */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          {orders.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 text-slate-400 gap-3">
              <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center border border-slate-100">
                <ChefHat size={32} className="text-slate-400" />
              </div>
              <div className="text-center">
                <p className="font-semibold text-slate-600 text-sm">
                  No Order History Found
                </p>
                <p className="text-xs text-slate-400 mt-0.5">
                  Completed orders and receipts will show up here
                </p>
              </div>
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="text-center py-12 text-slate-400 text-xs">
              No orders matched "{searchTerm}"
            </div>
          ) : (
            <div className="space-y-3">
              {filteredOrders.map((order) => {
                const isExpanded = expandedOrderId === order.id;
                const itemsCount =
                  order.items?.reduce((acc, curr) => acc + curr.quantity, 0) ||
                  order.items?.length ||
                  0;

                const chairLabel =
                  order.chair && order.chair !== "All"
                    ? `Chair ${order.chair}`
                    : order.chair === "All"
                      ? "Whole Table"
                      : null;

                const gstLabel =
                  order.gstPercent !== undefined ? order.gstPercent : 5;

                return (
                  <div
                    key={order.id}
                    className="bg-white border border-slate-200 rounded-xl p-3.5 sm:p-4 hover:border-slate-300 hover:shadow-xs transition-all"
                  >
                    <div className="flex items-center justify-between gap-3">
                      {/* Left: ID & Date & Table & Chair & Cashier */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                          <span className="font-bold text-slate-900 text-xs sm:text-sm">
                            #{order.id}
                          </span>
                          <span className="text-[10px] sm:text-[11px] px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full font-semibold">
                            Completed
                          </span>
                          <span className="text-[10px] sm:text-[11px] px-2 py-0.5 bg-slate-100 text-slate-700 rounded-full font-medium flex items-center gap-1">
                            {getPaymentIcon(order.paymentMethod)}
                            {order.paymentMethod || "Cash"}
                          </span>
                          <span className="text-[10px] sm:text-[11px] px-2 py-0.5 bg-orange-50 text-orange-700 border border-orange-200 rounded-full font-semibold flex items-center gap-1">
                            <UtensilsCrossed size={11} />
                            {order.table || "Table #04"}
                          </span>
                          {chairLabel && (
                            <span className="text-[10px] sm:text-[11px] px-2 py-0.5 bg-orange-50 text-orange-700 border border-orange-200 rounded-full font-semibold flex items-center gap-1">
                              <Armchair size={11} />
                              {chairLabel}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-400 mt-1">
                          {order.date} at {order.time} • Cashier:{" "}
                          <span className="font-medium text-slate-600">
                            {order.cashier || "Admin"}
                          </span>{" "}
                          • {itemsCount} item{itemsCount !== 1 ? "s" : ""}
                        </p>
                      </div>

                      {/* Right: Total & Actions */}
                      <div className="flex items-center gap-2 shrink-0">
                        <div className="text-right">
                          <span className="text-xs sm:text-sm font-extrabold text-slate-900 block">
                            ₹{order.total ? order.total.toFixed(2) : "0.00"}
                          </span>
                        </div>

                        {/* View Items Toggle */}
                        <button
                          type="button"
                          onClick={() => toggleExpand(order.id)}
                          className="flex items-center gap-1 text-[11px] text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-2 sm:px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer font-medium"
                          title="View order items"
                        >
                          {isExpanded ? (
                            <>
                              Hide <ChevronUp size={13} />
                            </>
                          ) : (
                            <>
                              Items <ChevronDown size={13} />
                            </>
                          )}
                        </button>

                        {/* Reprint Receipt */}
                        <button
                          type="button"
                          onClick={() => onReprintOrder(order)}
                          className="flex items-center gap-1 text-[11px] text-white bg-slate-900 hover:bg-slate-800 px-2.5 sm:px-3 py-1.5 rounded-lg transition-colors cursor-pointer font-semibold shadow-xs"
                          title="Reprint Receipt"
                        >
                          <Printer size={13} /> Reprint
                        </button>
                      </div>
                    </div>

                    {/* Expandable Items Breakdown */}
                    {isExpanded && (
                      <div className="mt-3 pt-3 border-t border-slate-100 text-xs bg-slate-50/70 p-3 rounded-lg space-y-1.5">
                        <div className="font-semibold text-slate-500 pb-1 border-b border-slate-200 flex justify-between">
                          <span>Item Details</span>
                          <span>Line Total</span>
                        </div>
                        {order.items?.map((item, idx) => {
                          const unitPrice = parsePrice(item.price);
                          const lineTotal = unitPrice * item.quantity;
                          return (
                            <div
                              key={item.id || idx}
                              className="flex justify-between items-center text-slate-700"
                            >
                              <span>
                                {item.name}{" "}
                                <span className="text-slate-400 font-medium">
                                  × {item.quantity}
                                </span>
                              </span>
                              <span className="font-semibold text-slate-900">
                                ₹{lineTotal.toFixed(2)}
                              </span>
                            </div>
                          );
                        })}

                        <div className="pt-2 border-t border-slate-200 space-y-1 text-slate-600 font-medium">
                          <div className="flex justify-between">
                            <span>Subtotal:</span>
                            <span>₹{order.subTotal?.toFixed(2) || "0.00"}</span>
                          </div>
                          {order.extraCharge > 0 && (
                            <div className="flex justify-between text-orange-600">
                              <span>
                                {order.extraChargeLabel || "Extra Charge"}:
                              </span>
                              <span>+₹{order.extraCharge.toFixed(2)}</span>
                            </div>
                          )}
                          {order.discount > 0 && (
                            <div className="flex justify-between text-emerald-700">
                              <span>Discount:</span>
                              <span>-₹{order.discount.toFixed(2)}</span>
                            </div>
                          )}
                          <div className="flex justify-between">
                            <span>GST ({gstLabel}%):</span>
                            <span>₹{order.tax?.toFixed(2) || "0.00"}</span>
                          </div>
                          <div className="flex justify-between font-bold text-slate-900 pt-1 border-t border-slate-200">
                            <span>Grand Total:</span>
                            <span>₹{order.total?.toFixed(2) || "0.00"}</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-3 bg-slate-50 border-t border-slate-100 text-center text-xs text-slate-500">
          Showing {filteredOrders.length} of {orders.length} order(s)
        </div>
      </div>
    </div>
  );
};

export default OrderHistory;
