import React from "react";
import { parsePrice } from "../utils/formatters";

const Receipt = ({ orderDetails = {}, cartItems = [] }) => {
  const items = orderDetails?.items || cartItems || [];
  const subTotal =
    orderDetails?.subTotal !== undefined
      ? orderDetails.subTotal
      : items.reduce(
          (sum, item) => sum + parsePrice(item.price) * item.quantity,
          0,
        );
  const extraCharge = orderDetails?.extraCharge || 0;
  const extraChargeLabel = orderDetails?.extraChargeLabel || "Extra Charge";
  const discount = orderDetails?.discount || 0;
  const gstPercent =
    orderDetails?.gstPercent !== undefined ? orderDetails.gstPercent : 5;
  const tax =
    orderDetails?.tax !== undefined
      ? orderDetails.tax
      : Math.max(0, subTotal + extraCharge - discount) * (gstPercent / 100);
  const total =
    orderDetails?.total !== undefined
      ? orderDetails.total
      : Math.max(0, subTotal + extraCharge - discount) + tax;

  const orderId = orderDetails?.id || "N/A";
  const date = orderDetails?.date || new Date().toLocaleDateString("en-IN");
  const time = orderDetails?.time || new Date().toLocaleTimeString("en-IN");
  const table = orderDetails?.table || "Table #04";
  const chair = orderDetails?.chair;
  const cashier = orderDetails?.cashier || "Admin";
  const paymentMethod = orderDetails?.paymentMethod || "Cash";
  const cashReceived = orderDetails?.cashReceived;
  const changeGiven = orderDetails?.changeGiven;

  const tableDisplay =
    chair && chair !== "All" ? `${table} (Chair ${chair})` : table;

  return (
    <div
      id="receipt-print"
      className="p-8 bg-white text-slate-900 font-mono text-xs max-w-sm mx-auto"
    >
      {/* Restaurant Header */}
      <div className="text-center border-b-2 border-dashed border-slate-400 pb-3 mb-3">
        <h1 className="text-xl font-black uppercase tracking-widest text-black">
          GRAND HOTEL
        </h1>
        <p className="text-[11px] text-slate-600">South Indian Cuisine</p>
        <p className="text-[11px] text-slate-600">123 Food Street, Tasty City</p>
        <p className="text-[11px] text-slate-600">Tel: +91 98765 43210</p>
        <p className="text-[10px] text-slate-500 mt-1">GSTIN: 33AAAAA0000A1Z5</p>
      </div>

      {/* Bill Meta Details */}
      <div className="flex flex-col gap-0.5 mb-3 text-[11px] pb-2 border-b border-slate-200">
        <div className="flex justify-between font-bold">
          <span>Bill No: #{orderId}</span>
          <span className="uppercase text-[10px] px-1.5 py-0.5 bg-slate-100 rounded">
            {paymentMethod}
          </span>
        </div>
        <div className="flex justify-between text-slate-600">
          <span>Date: {date}</span>
          <span>Time: {time}</span>
        </div>
        <div className="text-slate-800 font-semibold flex justify-between">
          <span>Table: {tableDisplay}</span>
          <span>Cashier: {cashier}</span>
        </div>
      </div>

      {/* Items Table */}
      <div className="border-b border-slate-300 pb-2 mb-2">
        <div className="flex justify-between font-bold mb-1.5 pb-1 border-b border-slate-200 text-[11px]">
          <span className="w-1/2">Item</span>
          <span className="w-1/4 text-center">Qty</span>
          <span className="w-1/4 text-right">Price</span>
        </div>
        {items?.map((item, idx) => {
          const unitPrice = parsePrice(item.price);
          const lineTotal = unitPrice * item.quantity;
          return (
            <div
              key={item.id || idx}
              className="flex justify-between py-1 text-[11px]"
            >
              <span className="w-1/2 truncate font-medium">{item.name}</span>
              <span className="w-1/4 text-center text-slate-600">
                {item.quantity} × {unitPrice.toFixed(0)}
              </span>
              <span className="w-1/4 text-right font-medium">
                {lineTotal.toFixed(2)}
              </span>
            </div>
          );
        })}
      </div>

      {/* Totals & Adjustments & Tax */}
      <div className="space-y-1 mb-3 text-[11px]">
        <div className="flex justify-between text-slate-700">
          <span>Subtotal</span>
          <span>₹{subTotal.toFixed(2)}</span>
        </div>

        {extraCharge > 0 && (
          <div className="flex justify-between text-slate-700">
            <span>{extraChargeLabel}</span>
            <span>+₹{extraCharge.toFixed(2)}</span>
          </div>
        )}

        {discount > 0 && (
          <div className="flex justify-between text-slate-700">
            <span>Discount</span>
            <span>-₹{discount.toFixed(2)}</span>
          </div>
        )}

        <div className="flex justify-between text-slate-700">
          <span>GST ({gstPercent}%)</span>
          <span>₹{tax.toFixed(2)}</span>
        </div>

        <div className="flex justify-between font-extrabold text-sm pt-1.5 border-t-2 border-dashed border-slate-400 text-black">
          <span>GRAND TOTAL</span>
          <span>₹{total.toFixed(2)}</span>
        </div>

        {paymentMethod === "Cash" && cashReceived !== undefined && (
          <div className="pt-2 text-[10px] text-slate-600 space-y-0.5 border-t border-slate-200">
            <div className="flex justify-between">
              <span>Cash Received:</span>
              <span>₹{parseFloat(cashReceived).toFixed(2)}</span>
            </div>
            {changeGiven !== undefined && changeGiven > 0 && (
              <div className="flex justify-between font-bold text-slate-800">
                <span>Change Returned:</span>
                <span>₹{parseFloat(changeGiven).toFixed(2)}</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Receipt Footer */}
      <div className="text-center text-[10px] mt-4 pt-3 border-t border-dashed border-slate-300 space-y-0.5">
        <p className="font-bold tracking-wide uppercase">Thank You!</p>
        <p className="text-slate-500">Please Visit Again</p>
      </div>
    </div>
  );
};

export default Receipt;
