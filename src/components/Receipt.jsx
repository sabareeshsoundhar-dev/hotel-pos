import React from "react";

const Receipt = ({ orderDetails = {}, cartItems = [] }) => {
  const subTotal = cartItems.reduce(
    (sum, item) => sum + parseFloat(item.price.slice(1)) * item.quantity,
    0,
  );
  const tax = subTotal * 0.05;
  const total = subTotal + tax;
  const orderId =
    orderDetails?.id || `POS-${Math.floor(Math.random() * 10000)}`;
  const date = orderDetails?.date;
  const time = orderDetails?.time;

  return (
    <div
      id="receipt-print"
      className="p-8 bg-white text-slate-800 font-mono text-sm"
    >
      <div className="text-center border-b-2 border-dashed border-slate-300 pb-4 mb-4">
        <h1 className="text-2xl font-bold uppercase tracking-widest">
          GRAND HOTEL
        </h1>
        <p className="text-xs text-slate-500">123 Food Street, Tasty City</p>
        <p className="text-xs text-slate-500">Tel: +91 12345 67890</p>
      </div>
      <div className="flex flex-col mb-4 text-xs">
        <span>Bill #{orderId}</span>
        <span>Date {date}</span>
        <span>Time {time}</span>
      </div>
      <div className="border-b border-slate-200 pb-2 mb-2">
        <div className="flex justify-between font-bold mb-1">
          <span className="flex-3">Item</span>
          <span className="flex-1 text-center">Qty</span>
          <span className="flex-1 text-right">Price</span>
        </div>
        {cartItems?.map((item) => (
          <div key={item.id} className="flex justify-between py-1">
            <span className="flex-3 truncate text-xs">{item.name}</span>
            <span className="flex-1 text-center">{item.quantity}</span>
            <span className="flex-1 text-right">
              {(Number(item.price.slice(1)) * item.quantity).toFixed(2)}
            </span>
          </div>
        ))}
      </div>
      <div className="space-y-1 mb-4">
        <div className="flex justify-between">
          <span>Subtotal</span>
          <span>{subTotal.toFixed(2)}</span>
        </div>
        <div className="flex justify-between">
          <span>GST (5%)</span>
          <span>{tax.toFixed(2)}</span>
        </div>
        <div className="flex justify-between font-bold text-lg pt-2 border-t-2 border-dashed border-slate-300">
          <span>Total</span>
          <span>{total.toFixed(2)}</span>
        </div>
      </div>
      <div className="text-center text-xs mt-8">
        <p className="font-bold">Thank You!</p>
        <p>Visit Again</p>
      </div>
    </div>
  );
};

export default Receipt;
