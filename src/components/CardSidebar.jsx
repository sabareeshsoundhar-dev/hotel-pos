import React, { useState, useEffect } from "react";
import {
  Armchair,
  Banknote,
  ChevronDown,
  ChevronUp,
  CreditCard,
  Minus,
  Percent,
  Plus,
  Printer,
  QrCode,
  ShoppingBasket,
  Tag,
  Trash2,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { parsePrice } from "../utils/formatters";

const CardSidebar = ({
  cart = [],
  table = "Table #04",
  tableType = "dine-in",
  chair = "All",
  cashier = "Admin",
  chargesSettings = {
    gstPercent: 5,
    takeawayChargePercent: 5,
    deliveryChargePercent: 10,
  },
  onClear,
  onUpdate,
  onSetQuantity,
  onRemove,
  onPrintReceipt,
  onCloseMobile,
}) => {
  const [paymentMethod, setPaymentMethod] = useState("Cash");
  const [cashReceived, setCashReceived] = useState("");

  // Optional Discount & Extra Charges - NEVER applied by default
  const [showAdjustments, setShowAdjustments] = useState(false);
  const [applyExtraCharge, setApplyExtraCharge] = useState(false);
  const [extraChargeType, setExtraChargeType] = useState("percent"); // "percent" | "flat"
  const [extraChargeLabel, setExtraChargeLabel] = useState("Parcel / Packaging");
  const [extraChargeValue, setExtraChargeValue] = useState("");

  const [applyDiscount, setApplyDiscount] = useState(false);
  const [discountType, setDiscountType] = useState("percent"); // "percent" | "flat"
  const [discountValue, setDiscountValue] = useState("");

  // When table changes, reset optional charges so they NEVER auto-apply
  useEffect(() => {
    if (tableType === "takeaway") {
      setExtraChargeLabel("Parcel / Packaging");
    } else if (tableType === "delivery") {
      setExtraChargeLabel("Delivery Fee");
    } else {
      setExtraChargeLabel("Extra Charge");
    }
    // Keep optional and disabled by default
    setApplyExtraCharge(false);
    setExtraChargeValue("");
    setApplyDiscount(false);
    setDiscountValue("");
  }, [tableType]);

  // Subtotal
  const subTotal = cart.reduce(
    (sum, item) =>
      sum +
      parsePrice(item.price) * (parseInt(item.quantity, 10) || 0),
    0,
  );

  // Extra charge calculation (only if explicitly checked and positive value entered)
  const numericExtraVal =
    applyExtraCharge && parseFloat(extraChargeValue) > 0
      ? parseFloat(extraChargeValue)
      : 0;
  const extraChargeAmount =
    numericExtraVal > 0
      ? extraChargeType === "percent"
        ? (subTotal * numericExtraVal) / 100
        : numericExtraVal
      : 0;

  // Discount calculation (only if explicitly checked and positive value entered)
  const numericDiscVal =
    applyDiscount && parseFloat(discountValue) > 0
      ? parseFloat(discountValue)
      : 0;
  const discountAmount =
    numericDiscVal > 0
      ? discountType === "percent"
        ? (subTotal * numericDiscVal) / 100
        : numericDiscVal
      : 0;

  // Dynamic GST calculation
  const gstPercent =
    chargesSettings?.gstPercent !== undefined ? chargesSettings.gstPercent : 5;

  // Net before tax
  const netAmount = Math.max(0, subTotal + extraChargeAmount - discountAmount);
  const tax = netAmount * (gstPercent / 100);
  const total = netAmount + tax;

  const totalItemsCount = cart.reduce(
    (sum, item) => sum + (parseInt(item.quantity, 10) || 0),
    0,
  );

  useEffect(() => {
    if (cart.length === 0) {
      setCashReceived("");
    }
  }, [cart.length]);

  const numericCash = parseFloat(cashReceived) || 0;
  const isCashInsufficient =
    paymentMethod === "Cash" && cashReceived !== "" && numericCash < total;

  const handleCheckout = () => {
    if (cart.length === 0) return;
    if (isCashInsufficient) return;

    const tendered =
      paymentMethod === "Cash"
        ? cashReceived !== ""
          ? numericCash
          : total
        : total;
    const change =
      paymentMethod === "Cash" ? Math.max(0, tendered - total) : 0;

    onPrintReceipt({
      paymentMethod,
      cashReceived: tendered,
      changeGiven: change,
      subTotal,
      extraCharge: extraChargeAmount,
      extraChargeLabel: extraChargeAmount > 0 ? extraChargeLabel : "",
      discount: discountAmount,
      gstPercent,
      tax,
      total,
      table,
      tableType,
      chair,
      cashier,
    });
  };

  return (
    <div className="h-full flex flex-col bg-white">
      {/* Header */}
      <div className="p-3.5 sm:p-4 border-b border-slate-100 flex justify-between items-center bg-white">
        <div>
          <div className="flex items-center gap-1.5 flex-wrap">
            <h2 className="text-base sm:text-lg font-bold text-slate-800">
              Current Order
            </h2>
            <span className="text-[11px] font-bold text-orange-600 bg-orange-50 border border-orange-200 px-2 py-0.5 rounded-md flex items-center gap-1">
              <UtensilsCrossed size={11} />
              {table}
            </span>
            {chair && chair !== "All" && (
              <span className="text-[11px] font-bold text-orange-600 bg-orange-50 border border-orange-200 px-2 py-0.5 rounded-md flex items-center gap-1">
                <Armchair size={11} />
                Chair {chair}
              </span>
            )}
            {chair === "All" && tableType === "dine-in" && (
              <span className="text-[10px] font-semibold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                Whole Table
              </span>
            )}
          </div>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Cashier: <span className="font-semibold text-slate-600">{cashier}</span> • {totalItemsCount} item{totalItemsCount !== 1 ? "s" : ""}
          </p>
        </div>

        <div className="flex items-center gap-1">
          {cart.length > 0 && (
            <button
              className="flex items-center gap-1 text-[11px] text-rose-500 font-semibold hover:bg-rose-50 px-2 py-1 rounded-lg transition-colors cursor-pointer"
              onClick={onClear}
              title="Clear Cart"
            >
              <Trash2 size={13} /> Clear
            </button>
          )}

          {/* Close button on Mobile Drawer */}
          {onCloseMobile && (
            <button
              onClick={onCloseMobile}
              className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 lg:hidden cursor-pointer"
              title="Close drawer"
            >
              <X size={20} />
            </button>
          )}
        </div>
      </div>

      {/* Cart Items List */}
      <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-2">
        {cart.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-300 space-y-3 py-12">
            <div className="w-14 h-14 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-300 border border-slate-100">
              <ShoppingBasket size={28} />
            </div>
            <div className="text-center">
              <p className="font-semibold text-slate-600 text-xs sm:text-sm">
                No items in this order
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Click menu dishes to add for {table}
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            {cart.map((item) => {
              const itemPrice = parsePrice(item.price);
              const lineTotal = itemPrice * (parseInt(item.quantity, 10) || 0);
              return (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-2.5 rounded-xl border border-slate-100 hover:border-slate-200 bg-slate-50/50 transition-all"
                >
                  <div className="flex-1 min-w-0 pr-2">
                    <h4 className="font-semibold text-slate-700 text-xs sm:text-sm truncate">
                      {item.name}
                    </h4>
                    <p className="text-[11px] text-slate-400">
                      ₹{itemPrice.toFixed(2)} × {item.quantity} ={" "}
                      <span className="font-medium text-slate-700">
                        ₹{lineTotal.toFixed(2)}
                      </span>
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      className="cursor-pointer w-6 h-6 sm:w-7 sm:h-7 rounded-lg bg-white border border-slate-200 flex items-center justify-center hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 text-slate-600 transition-colors"
                      onClick={() => onUpdate(item, -1)}
                      title="Decrease"
                    >
                      <Minus size={12} />
                    </button>
                    <input
                      type="number"
                      min="0"
                      max="999"
                      value={item.quantity}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val === "") {
                          onSetQuantity?.(item.id, "");
                        } else {
                          const num = parseInt(val, 10);
                          if (!isNaN(num)) {
                            if (num <= 0) {
                              onRemove(item.id);
                            } else {
                              onSetQuantity?.(item.id, num);
                            }
                          }
                        }
                      }}
                      onBlur={(e) => {
                        const num = parseInt(e.target.value, 10);
                        if (isNaN(num) || num <= 0) {
                          onRemove(item.id);
                        }
                      }}
                      className="w-9 sm:w-10 text-center text-xs sm:text-sm font-bold text-slate-800 bg-white border border-slate-200 rounded-lg py-0.5 focus:outline-none focus:ring-1 focus:ring-orange-500 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                      title="Type quantity (0 to remove)"
                    />
                    <button
                      className="cursor-pointer w-6 h-6 sm:w-7 sm:h-7 rounded-lg bg-white border border-slate-200 flex items-center justify-center hover:bg-emerald-50 hover:text-emerald-600 hover:border-emerald-200 text-slate-600 transition-colors"
                      onClick={() => onUpdate(item, 1)}
                      title="Increase"
                    >
                      <Plus size={12} />
                    </button>
                    <button
                      className="cursor-pointer w-6 h-6 sm:w-7 sm:h-7 rounded-lg bg-white border border-slate-200 flex items-center justify-center hover:bg-rose-50 text-slate-400 hover:text-rose-500 hover:border-rose-200 transition-colors ml-0.5"
                      onClick={() => onRemove(item.id)}
                      title="Remove item"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Bill Summary & Adjustments & Payment */}
      <div className="p-3 sm:p-4 bg-slate-50 border-t border-slate-200 space-y-2.5">
        {/* Discount & Charges Accordion Toggle (Optional) */}
        <div className="border border-slate-200/80 rounded-xl bg-white overflow-hidden">
          <button
            type="button"
            onClick={() => setShowAdjustments((prev) => !prev)}
            className="w-full px-3 py-2 text-xs font-semibold text-slate-700 flex justify-between items-center hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-1.5">
              <Tag size={13} className="text-orange-500" />
              Discount & Extra Charges
              {(extraChargeAmount > 0 || discountAmount > 0) && (
                <span className="text-[10px] bg-orange-100 text-orange-700 px-1.5 py-0.2 rounded-full font-bold">
                  Applied
                </span>
              )}
            </span>
            {showAdjustments ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>

          {showAdjustments && (
            <div className="p-3 border-t border-slate-100 space-y-2.5 text-xs bg-slate-50/50">
              {/* Optional Extra / Parcel Charge */}
              <div className="bg-white p-2.5 rounded-xl border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2 cursor-pointer font-bold text-slate-700">
                    <input
                      type="checkbox"
                      checked={applyExtraCharge}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setApplyExtraCharge(checked);
                        if (checked && !extraChargeValue) {
                          if (tableType === "takeaway") {
                            setExtraChargeLabel("Parcel / Packaging");
                            setExtraChargeValue(
                              chargesSettings?.takeawayChargePercent?.toString() ||
                              "5",
                            );
                          } else if (tableType === "delivery") {
                            setExtraChargeLabel("Delivery Fee");
                            setExtraChargeValue(
                              chargesSettings?.deliveryChargePercent?.toString() ||
                              "10",
                            );
                          } else {
                            setExtraChargeLabel("Extra Charge");
                            setExtraChargeValue("5");
                          }
                        }
                      }}
                      className="w-4 h-4 rounded text-orange-600 focus:ring-orange-500 cursor-pointer accent-[#6b21a8]"
                    />
                    <span>Add Extra / Parcel Charge</span>
                  </label>
                  {applyExtraCharge && (
                    <div className="flex gap-1 text-[10px]">
                      <button
                        type="button"
                        onClick={() => setExtraChargeType("percent")}
                        className={`px-1.5 py-0.5 rounded cursor-pointer ${extraChargeType === "percent"
                          ? "bg-slate-900 text-white font-bold"
                          : "bg-slate-200 text-slate-600"
                          }`}
                      >
                        %
                      </button>
                      <button
                        type="button"
                        onClick={() => setExtraChargeType("flat")}
                        className={`px-1.5 py-0.5 rounded cursor-pointer ${extraChargeType === "flat"
                          ? "bg-slate-900 text-white font-bold"
                          : "bg-slate-200 text-slate-600"
                          }`}
                      >
                        ₹ Flat
                      </button>
                    </div>
                  )}
                </div>

                {applyExtraCharge && (
                  <div className="flex gap-2 pt-1">
                    <input
                      type="text"
                      placeholder="Charge Name (e.g. Parcel)"
                      value={extraChargeLabel}
                      onChange={(e) => setExtraChargeLabel(e.target.value)}
                      className="flex-1 px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                    />
                    <input
                      type="number"
                      min="0"
                      placeholder={extraChargeType === "percent" ? "5%" : "₹20"}
                      value={extraChargeValue}
                      onChange={(e) => setExtraChargeValue(e.target.value)}
                      className="w-20 px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs text-right font-bold"
                    />
                  </div>
                )}
              </div>

              {/* Optional Discount */}
              <div className="bg-white p-2.5 rounded-xl border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2 cursor-pointer font-bold text-slate-700">
                    <input
                      type="checkbox"
                      checked={applyDiscount}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setApplyDiscount(checked);
                        if (checked && !discountValue) {
                          setDiscountValue("5");
                        }
                      }}
                      className="w-4 h-4 rounded text-orange-600 focus:ring-orange-500 cursor-pointer accent-[#6b21a8]"
                    />
                    <span>Add Discount</span>
                  </label>
                  {applyDiscount && (
                    <div className="flex gap-1 text-[10px]">
                      <button
                        type="button"
                        onClick={() => setDiscountType("percent")}
                        className={`px-1.5 py-0.5 rounded cursor-pointer ${discountType === "percent"
                          ? "bg-slate-900 text-white font-bold"
                          : "bg-slate-200 text-slate-600"
                          }`}
                      >
                        %
                      </button>
                      <button
                        type="button"
                        onClick={() => setDiscountType("flat")}
                        className={`px-1.5 py-0.5 rounded cursor-pointer ${discountType === "flat"
                          ? "bg-slate-900 text-white font-bold"
                          : "bg-slate-200 text-slate-600"
                          }`}
                      >
                        ₹ Flat
                      </button>
                    </div>
                  )}
                </div>

                {applyDiscount && (
                  <div className="flex gap-2 items-center pt-1">
                    <input
                      type="number"
                      min="0"
                      placeholder={
                        discountType === "percent" ? "e.g. 10%" : "₹50"
                      }
                      value={discountValue}
                      onChange={(e) => setDiscountValue(e.target.value)}
                      className="flex-1 px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold"
                    />
                    <div className="flex gap-1">
                      {[5, 10].map((pct) => (
                        <button
                          key={pct}
                          type="button"
                          onClick={() => {
                            setDiscountType("percent");
                            setDiscountValue(pct.toString());
                          }}
                          className="px-2 py-1 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-lg text-[10px] font-semibold text-slate-700 cursor-pointer"
                        >
                          {pct}%
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Price Breakdown */}
        <div className="space-y-1 text-xs text-slate-500">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span className="font-medium text-slate-700">
              ₹{subTotal.toFixed(2)}
            </span>
          </div>

          {extraChargeAmount > 0 && (
            <div className="flex justify-between text-slate-600">
              <span>{extraChargeLabel || "Extra Charge"}</span>
              <span className="font-semibold text-orange-600">
                +₹{extraChargeAmount.toFixed(2)}
              </span>
            </div>
          )}

          {discountAmount > 0 && (
            <div className="flex justify-between text-emerald-700">
              <span>Discount</span>
              <span className="font-semibold">
                -₹{discountAmount.toFixed(2)}
              </span>
            </div>
          )}

          <div className="flex justify-between">
            <span>GST ({gstPercent}%)</span>
            <span className="font-medium text-slate-700">
              ₹{tax.toFixed(2)}
            </span>
          </div>

          <div className="flex justify-between text-xs sm:text-sm text-slate-900 font-bold pt-1.5 border-t border-slate-200">
            <span>Total Payable</span>
            <span className="text-base text-emerald-700 font-black">
              ₹{total.toFixed(2)}
            </span>
          </div>
        </div>

        {/* Payment Method Selector */}
        <div>
          <label className="block text-[11px] font-semibold text-slate-600 mb-1">
            Payment Mode
          </label>
          <div className="grid grid-cols-3 gap-1 bg-slate-200/70 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setPaymentMethod("Cash")}
              className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${paymentMethod === "Cash"
                ? "bg-white text-emerald-700 shadow-xs border border-emerald-200/70"
                : "text-slate-600 hover:text-emerald-700 hover:bg-emerald-100/70 hover:border-emerald-200/60 border border-transparent"
                }`}
            >
              <Banknote size={14} /> Cash
            </button>
            <button
              type="button"
              onClick={() => setPaymentMethod("UPI")}
              className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${paymentMethod === "UPI"
                ? "bg-white text-blue-700 shadow-xs border border-blue-200/70"
                : "text-slate-600 hover:text-blue-700 hover:bg-blue-100/70 hover:border-blue-200/60 border border-transparent"
                }`}
            >
              <QrCode size={14} /> UPI
            </button>
            <button
              type="button"
              onClick={() => setPaymentMethod("Card")}
              className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${paymentMethod === "Card"
                ? "bg-white text-amber-700 shadow-xs border border-amber-200/70"
                : "text-slate-600 hover:text-amber-700 hover:bg-amber-100/70 hover:border-amber-200/60 border border-transparent"
                }`}
            >
              <CreditCard size={14} /> Card
            </button>
          </div>
        </div>

        {/* Cash Tendered & Change */}
        {paymentMethod === "Cash" && (
          <div className="bg-white p-2.5 rounded-xl border border-slate-200 space-y-1.5 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-500 font-medium">Cash Received:</span>
              <div className="relative w-28">
                <span className="absolute left-2 top-1.5 text-slate-400 font-bold">
                  ₹
                </span>
                <input
                  type="number"
                  placeholder={total > 0 ? total.toFixed(0) : "0"}
                  value={cashReceived}
                  onChange={(e) => setCashReceived(e.target.value)}
                  className="w-full pl-6 pr-2 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold text-slate-800 text-right focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>
            </div>

            {total > 0 && (
              <div className="flex items-center gap-1 pt-0.5 overflow-x-auto no-scrollbar">
                <button
                  type="button"
                  onClick={() => setCashReceived(total.toFixed(2))}
                  className="px-2 py-0.5 bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-200 border border-transparent rounded text-[11px] font-medium text-slate-600 transition-colors cursor-pointer shrink-0"
                >
                  Exact
                </button>
                {[100, 200, 500, 1000].map((amt) => {
                  if (amt >= Math.floor(total)) {
                    return (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => setCashReceived(amt.toString())}
                        className="px-2 py-0.5 bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-200 border border-transparent rounded text-[11px] font-medium text-slate-600 transition-colors cursor-pointer shrink-0"
                      >
                        ₹{amt}
                      </button>
                    );
                  }
                  return null;
                })}
              </div>
            )}

            {cashReceived !== "" && (
              <div className="flex justify-between items-center pt-1 border-t border-slate-100">
                <span className="font-semibold text-slate-600">
                  {numericCash >= total
                    ? "Change to Return:"
                    : "Remaining Balance:"}
                </span>
                <span
                  className={`font-bold ${numericCash >= total ? "text-emerald-600" : "text-rose-500"
                    }`}
                >
                  ₹{Math.abs(numericCash - total).toFixed(2)}
                </span>
              </div>
            )}
          </div>
        )}

        {/* UPI Info */}
        {paymentMethod === "UPI" && (
          <div className="bg-blue-50/70 border border-blue-100 p-2 rounded-xl flex items-center gap-2 text-xs text-blue-800">
            <div className="p-1.5 bg-white rounded-lg border border-blue-200 shadow-xs shrink-0">
              <QrCode size={16} className="text-blue-600" />
            </div>
            <div>
              <p className="font-semibold">Scan QR at counter</p>
              <p className="text-[10px] text-blue-600">
                GPay, PhonePe, Paytm supported
              </p>
            </div>
          </div>
        )}

        {/* Card Info */}
        {paymentMethod === "Card" && (
          <div className="bg-amber-50/70 border border-amber-100 p-2 rounded-xl flex items-center gap-2 text-xs text-amber-800">
            <div className="p-1.5 bg-white rounded-lg border border-amber-200 shadow-xs shrink-0">
              <CreditCard size={16} className="text-amber-600" />
            </div>
            <div>
              <p className="font-semibold">Swipe / Contactless Card</p>
              <p className="text-[10px] text-amber-600">
                POS Terminal payment
              </p>
            </div>
          </div>
        )}

        {/* Print Receipt Button */}
        <button
          onClick={handleCheckout}
          disabled={cart.length === 0 || isCashInsufficient}
          className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-bold py-2.5 rounded-xl transition-all shadow-md active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer text-xs sm:text-sm"
        >
          <Printer size={16} />
          {isCashInsufficient ? "Insufficient Cash" : "Complete & Print Receipt"}
        </button>
      </div>
    </div>
  );
};

export default CardSidebar;
