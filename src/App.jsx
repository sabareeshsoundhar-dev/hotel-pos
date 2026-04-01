import React, { useEffect, useState } from "react";
import CardSidebar from "./components/CardSidebar";
import { Clock, ReceiptText, Search } from "lucide-react";
import menuData from "./data/menu.json";
import Menu from "./components/Menu";
import OrderHistory from "./components/OrderHistory";
import Receipt from "./components/Receipt";

const App = () => {
  const [selectCategory, setSelectCategory] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [showHistory, setShowHistory] = useState(false);
  const [printOrder, setPrintOrder] = useState([]);

  // load previous cart item from localstorage
  const [cart, setCart] = useState(() => {
    const savedCart = localStorage.getItem("hotel-pos-cart");
    return savedCart ? JSON.parse(savedCart) : [];
  });

  // load previous orders item from localstorage
  const [orders, setOrders] = useState(() => {
    const savedOrders = localStorage.getItem("hotel-pos-orders");
    return savedOrders ? JSON.parse(savedOrders) : [];
  });

  // update cart item
  const updateCart = (item, quantity) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === item.id);
      if (existing) {
        const newQty = existing.quantity + quantity;
        if (newQty < 0) return prev.filter((i) => i.id !== item.id);
        return prev.map((i) =>
          i.id === item.id ? { ...i, quantity: newQty } : i,
        );
      }
      if (quantity > 0) {
        return [...prev, { ...item, quantity: 1 }];
      }
    });
  };
  const onClear = () => {
    if (window.confirm("Clear all items from cart?")) setCart([]);
  };
  const categories = ["All", ...new Set(menuData.map((item) => item.category))];
  const filteredMenu = menuData.filter((item) => {
    const matchCategory =
      selectCategory === "All" || item.category === selectCategory;
    const matchSearch = item.name
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    return matchCategory && matchSearch;
  });

  useEffect(() => {
    localStorage.setItem("hotel-pos-cart", JSON.stringify(cart));
  }, [cart]);
  useEffect(() => {
    localStorage.setItem("hotel-pos-orders", JSON.stringify(orders));
  }, [orders]);

  // print receipt
  const handlePrintReceipt = () => {
    const subTotal = cart.reduce(
      (sum, item) => sum + parseFloat(item.price.slice(1)) * item.quantity,
      0,
    );
    const tax = subTotal * 0.05;
    const total = subTotal + tax;
    const newOrder = {
      id: "POS-" + Date.now().toString(),
      date: new Date().toLocaleString("en-IN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      }),
      time: new Date().toLocaleString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      }),
      items: cart,
      total: total,
      tax: tax,
    };
    setOrders((prev) => [...prev, newOrder]);
    setPrintOrder(newOrder);
    setTimeout(() => {
      window.print();
      setCart([]);
      setPrintOrder(null);
    });
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* main content */}
      <main className="flex-1 flex flex-col">
        <header className="bg-white border-b border-slate-200 p-6 flex items-center justify-between">
          {/* brand name */}
          <div className="flex items-center justify-between w-full">
            <div>
              <h1 className="text-2xl font-black tracking-tight flex justc items-center gap-2 text-orange-500 mb-2">
                <ReceiptText size={30} /> Bill Bite
              </h1>
              <p className="text-slate-400 text-sm font-medium">
                Table #04 - Cashier: Admin
              </p>
            </div>
            {/* History + Search */}
            <div className="flex items-center justify-between space-x-4">
              <button
                onClick={() => setShowHistory((prev) => !prev)}
                className="flex items-center gap-2 px-4 py-2 bg-slate-100 text-slate-600 rounded-xl hover:bg-slate-200 transaction-colors font-bold text-sm cursor-pointer"
              >
                <Clock className="w-4.5 h-4.5" /> History
              </button>
              <div className="relative">
                <Search className="absolute top-2.5 left-2 w-4 h-4" />
                <input
                  type="text"
                  value={searchTerm}
                  placeholder="Search Food..."
                  className="pl-10 pr-4 py-2 bg-slate-100 broder-none rounded-xl text-sm focus:ring-slate-900 w-64 transition-all"
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
          </div>
        </header>
        {/* Categories */}
        <div className="p-6 overflow-x-auto bg-white border-b border-slate-100 no-scrollbar">
          <div className="flex space-x-2">
            {categories.map((cat, index) => (
              <button
                className={`px-5 py-2 rounded-xl text-sm font-bold transition-all ${selectCategory === cat ? "bg-slate-900 text-white shadow-lg shadow-slate-200 scale-105" : "bg-slate-50 text-slate-500 hover:bg-slate-100"} cursor-pointer`}
                key={index}
                onClick={() => setSelectCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
        {/* Menus */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredMenu.map((item, index) => (
              <Menu key={index} item={item} onUpdate={updateCart} />
            ))}
          </div>
        </div>
      </main>
      {/* card sidebar */}
      <aside className="w-100">
        <CardSidebar
          cart={cart}
          onClear={onClear}
          onUpdate={updateCart}
          onPrintReceipt={handlePrintReceipt}
        />
      </aside>
      {/* Print area */}
      <div id="printable-area" className="hidden">
        <Receipt
          orderDetails={printOrder}
          cartItems={printOrder ? printOrder?.items : cart}
        />
      </div>
      {showHistory && (
        <OrderHistory orders={orders} onHistoryClose={setShowHistory} />
      )}
    </div>
  );
};

export default App;
