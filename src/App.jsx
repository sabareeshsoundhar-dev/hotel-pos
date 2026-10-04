import React, { useEffect, useState } from "react";
import CardSidebar from "./components/CardSidebar";
import {
  Armchair,
  Clock,
  Menu as MenuIcon,
  Plus,
  ReceiptText,
  Search,
  Settings2,
  ShoppingBag,
  User,
  UtensilsCrossed,
  X,
} from "lucide-react";
import menuData from "./data/menu.json";
import Menu from "./components/Menu";
import OrderHistory from "./components/OrderHistory";
import Receipt from "./components/Receipt";
import MenuManagerModal from "./components/MenuManagerModal";
import Toast from "./components/Toast";
import ModernDropdown from "./components/ModernDropdown";
import { formatCurrency, parsePrice } from "./utils/formatters";
import secureStorage from "./utils/secureStorage";

const DEFAULT_TABLES = [
  { id: "t1", name: "Table #01", chairs: 4, type: "dine-in" },
  { id: "t2", name: "Table #02", chairs: 2, type: "dine-in" },
  { id: "t3", name: "Table #03", chairs: 6, type: "dine-in" },
  { id: "t4", name: "Table #04", chairs: 4, type: "dine-in" },
  { id: "t5", name: "Table #05", chairs: 4, type: "dine-in" },
  { id: "t6", name: "Table #06", chairs: 4, type: "dine-in" },
  { id: "t7", name: "Table #07", chairs: 2, type: "dine-in" },
  { id: "t8", name: "Table #08", chairs: 8, type: "dine-in" },
  { id: "takeaway", name: "Takeaway / Parcel", chairs: 0, type: "takeaway" },
  { id: "delivery", name: "Delivery", chairs: 0, type: "delivery" },
];

const DEFAULT_CASHIERS = [
  "Admin",
  "Suresh (Counter 1)",
  "Priya (Counter 2)",
  "Staff",
];

const App = () => {
  // 1. Menu Management in Secure Storage
  const [menuList, setMenuList] = useState(() => {
    const saved = secureStorage.getItem("hotel-pos-menu");
    if (saved && Array.isArray(saved) && saved.length > 0) return saved;
    const initial = menuData.map((item) => ({ ...item, isAvailable: true }));
    secureStorage.setItem("hotel-pos-menu", initial);
    return initial;
  });

  // 2. Table & Chair Multi-cart State (Point 2)
  const [tables, setTables] = useState(() => {
    return secureStorage.getItem("hotel-pos-tables-list-v2", DEFAULT_TABLES);
  });

  const [selectedTableId, setSelectedTableId] = useState(() => {
    return secureStorage.getItem("hotel-pos-selected-table-id", "t4");
  });

  const [selectedChair, setSelectedChair] = useState(() => {
    return secureStorage.getItem("hotel-pos-selected-chair", "All");
  });

  // Table-wise and chair-wise active carts dictionary: { [cartKey]: items[] }
  const [tableCarts, setTableCarts] = useState(() => {
    return secureStorage.getItem("hotel-pos-multi-carts", {});
  });

  // 3. Cashier & Charges Settings
  const [cashiers, setCashiers] = useState(() => {
    return secureStorage.getItem("hotel-pos-cashiers-list", DEFAULT_CASHIERS);
  });

  const [selectedCashier, setSelectedCashier] = useState(() => {
    return secureStorage.getItem("hotel-pos-cashier", "Admin");
  });

  const [chargesSettings, setChargesSettings] = useState(() => {
    const saved = secureStorage.getItem("hotel-pos-charges-settings");
    if (saved && typeof saved === "object") {
      return {
        gstPercent: saved.gstPercent !== undefined ? saved.gstPercent : 5,
        takeawayChargePercent:
          saved.takeawayChargePercent !== undefined
            ? saved.takeawayChargePercent
            : 5,
        deliveryChargePercent:
          saved.deliveryChargePercent !== undefined
            ? saved.deliveryChargePercent
            : 10,
      };
    }
    return {
      gstPercent: 5,
      takeawayChargePercent: 5,
      deliveryChargePercent: 10,
    };
  });

  // UI state
  const [selectCategory, setSelectCategory] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [showHistory, setShowHistory] = useState(false);
  const [showMenuManager, setShowMenuManager] = useState(false);
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [showMobileCart, setShowMobileCart] = useState(false);
  const [printOrder, setPrintOrder] = useState(null);

  // Past completed orders
  const [orders, setOrders] = useState(() => {
    return secureStorage.getItem("hotel-pos-orders", []);
  });

  // Modal custom inputs
  const [newTableName, setNewTableName] = useState("");
  const [newTableChairs, setNewTableChairs] = useState("4");
  const [newCashierInput, setNewCashierInput] = useState("");

  // Notification Toast state
  const [toast, setToast] = useState({ message: "", type: "info" });
  const showToast = (message, type = "info") => setToast({ message, type });

  // Persist encrypted selections
  useEffect(() => {
    secureStorage.setItem("hotel-pos-menu", menuList);
  }, [menuList]);

  useEffect(() => {
    secureStorage.setItem("hotel-pos-tables-list-v2", tables);
  }, [tables]);

  useEffect(() => {
    secureStorage.setItem("hotel-pos-selected-table-id", selectedTableId);
  }, [selectedTableId]);

  useEffect(() => {
    secureStorage.setItem("hotel-pos-selected-chair", selectedChair);
  }, [selectedChair]);

  useEffect(() => {
    secureStorage.setItem("hotel-pos-multi-carts", tableCarts);
  }, [tableCarts]);

  useEffect(() => {
    secureStorage.setItem("hotel-pos-cashier", selectedCashier);
  }, [selectedCashier]);

  useEffect(() => {
    secureStorage.setItem("hotel-pos-cashiers-list", cashiers);
  }, [cashiers]);

  useEffect(() => {
    secureStorage.setItem("hotel-pos-charges-settings", chargesSettings);
  }, [chargesSettings]);

  useEffect(() => {
    secureStorage.setItem("hotel-pos-orders", orders);
  }, [orders]);

  // Active table info
  const currentTable =
    tables.find((t) => t.id === selectedTableId) || tables[0] || DEFAULT_TABLES[0];

  // Cart key calculation
  const getCartKey = (tableId, chair, tableType) => {
    if (tableType !== "dine-in") return `${tableId}`;
    return chair === "All" ? `${tableId}_all` : `${tableId}_chair_${chair}`;
  };

  const currentCartKey = getCartKey(
    currentTable.id,
    selectedChair,
    currentTable.type,
  );
  const activeCart = tableCarts[currentCartKey] || [];

  // Real-world scenario: Check if any chair has an active bill (hide Whole Table if true)
  const hasAnyChairItems =
    currentTable.type === "dine-in" &&
    Array.from({ length: currentTable.chairs || 4 }, (_, idx) => {
      const k = getCartKey(currentTable.id, (idx + 1).toString(), "dine-in");
      return tableCarts[k] && tableCarts[k].length > 0;
    }).some(Boolean);

  // Real-world scenario: Check if Whole Table has active items (hide individual chairs if true)
  const wholeTableKey = getCartKey(currentTable.id, "All", "dine-in");
  const hasWholeTableItems =
    currentTable.type === "dine-in" &&
    tableCarts[wholeTableKey] &&
    tableCarts[wholeTableKey].length > 0;

  // If any chair has items and currently selected is "All", auto-switch to active chair
  useEffect(() => {
    if (
      currentTable.type === "dine-in" &&
      hasAnyChairItems &&
      selectedChair === "All"
    ) {
      const firstChairWithItems =
        Array.from(
          { length: currentTable.chairs || 4 },
          (_, idx) => (idx + 1).toString(),
        ).find((c) => {
          const k = getCartKey(currentTable.id, c, "dine-in");
          return tableCarts[k] && tableCarts[k].length > 0;
        }) || "1";
      setSelectedChair(firstChairWithItems);
    }
  }, [selectedTableId, hasAnyChairItems, selectedChair]);

  // If Whole Table has items and currently selected is a chair, auto-switch to "All"
  useEffect(() => {
    if (
      currentTable.type === "dine-in" &&
      hasWholeTableItems &&
      selectedChair !== "All"
    ) {
      setSelectedChair("All");
    }
  }, [selectedTableId, hasWholeTableItems, selectedChair]);

  // Update item quantity in active cart
  const updateCart = (item, quantity) => {
    setTableCarts((prev) => {
      const currentList = prev[currentCartKey] || [];
      const existing = currentList.find((i) => i.id === item.id);
      let nextList;
      if (existing) {
        const newQty = existing.quantity + quantity;
        if (newQty <= 0) {
          nextList = currentList.filter((i) => i.id !== item.id);
        } else {
          nextList = currentList.map((i) =>
            i.id === item.id ? { ...i, quantity: newQty } : i,
          );
        }
      } else if (quantity > 0) {
        nextList = [...currentList, { ...item, quantity: 1 }];
      } else {
        nextList = currentList;
      }
      return { ...prev, [currentCartKey]: nextList };
    });
  };

  // Remove single item directly
  const removeFromCart = (id) => {
    setTableCarts((prev) => ({
      ...prev,
      [currentCartKey]: (prev[currentCartKey] || []).filter((i) => i.id !== id),
    }));
  };

  // Set exact quantity for an item (direct typing by cashier)
  const setItemQuantity = (id, newQty) => {
    setTableCarts((prev) => {
      const currentList = prev[currentCartKey] || [];
      if (newQty === "" || newQty === 0) {
        return {
          ...prev,
          [currentCartKey]: currentList.map((i) =>
            i.id === id ? { ...i, quantity: newQty } : i,
          ),
        };
      }
      const qty = parseInt(newQty, 10);
      if (isNaN(qty) || qty <= 0) {
        return {
          ...prev,
          [currentCartKey]: currentList.filter((i) => i.id !== id),
        };
      }
      return {
        ...prev,
        [currentCartKey]: currentList.map((i) =>
          i.id === id ? { ...i, quantity: qty } : i,
        ),
      };
    });
  };

  // Clear current active table/chair cart
  const onClear = () => {
    const chairText =
      currentTable.type === "dine-in" && selectedChair !== "All"
        ? ` (Chair ${selectedChair})`
        : "";
    if (window.confirm(`Clear all items for ${currentTable.name}${chairText}?`)) {
      setTableCarts((prev) => ({
        ...prev,
        [currentCartKey]: [],
      }));
      showToast(`Cart cleared for ${currentTable.name}${chairText}`, "info");
    }
  };

  // Add custom table
  const handleAddTable = (e) => {
    e?.preventDefault();
    const trimmed = newTableName.trim();
    if (!trimmed) return;
    const chairsCount = parseInt(newTableChairs, 10) || 4;
    const newId = "t_" + Date.now().toString().slice(-4);
    const newObj = {
      id: newId,
      name: trimmed,
      chairs: chairsCount,
      type: "dine-in",
    };
    setTables((prev) => [...prev, newObj]);
    setSelectedTableId(newId);
    setSelectedChair("All");
    setNewTableName("");
    showToast(`Added ${newObj.name} (${newObj.chairs} chairs)`, "success");
  };

  // Add custom cashier
  const handleAddCashier = (e) => {
    e?.preventDefault();
    const trimmed = newCashierInput.trim();
    if (!trimmed) return;
    if (!cashiers.includes(trimmed)) {
      setCashiers((prev) => [...prev, trimmed]);
    }
    setSelectedCashier(trimmed);
    setNewCashierInput("");
    showToast(`Added cashier ${trimmed}`, "success");
  };

  // Switch table
  const handleSelectTable = (tableId) => {
    if (tableId === "__add_new__") {
      setShowConfigModal(true);
      return;
    }
    setSelectedTableId(tableId);
    setSelectedChair("All");
  };

  // Menu categories
  const categories = ["All", ...new Set(menuList.map((item) => item.category))];

  const filteredMenu = menuList.filter((item) => {
    const matchCategory =
      selectCategory === "All" || item.category === selectCategory;
    const matchSearch = item.name
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    return matchCategory && matchSearch;
  });

  // Print receipt & save completed order
  const handlePrintReceipt = (paymentInfo = {}) => {
    if (activeCart.length === 0) return;

    const newOrder = {
      id: "POS-" + Date.now().toString().slice(-6),
      date: new Date().toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      }),
      time: new Date().toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      }),
      table: currentTable.name,
      tableType: currentTable.type,
      chair: selectedChair,
      cashier: selectedCashier,
      items: [...activeCart],
      subTotal: paymentInfo.subTotal,
      extraCharge: paymentInfo.extraCharge || 0,
      extraChargeLabel: paymentInfo.extraChargeLabel || "",
      discount: paymentInfo.discount || 0,
      gstPercent:
        paymentInfo.gstPercent !== undefined
          ? paymentInfo.gstPercent
          : chargesSettings?.gstPercent !== undefined
            ? chargesSettings.gstPercent
            : 5,
      tax: paymentInfo.tax,
      total: paymentInfo.total,
      paymentMethod: paymentInfo.paymentMethod || "Cash",
      cashReceived: paymentInfo.cashReceived || paymentInfo.total,
      changeGiven: paymentInfo.changeGiven || 0,
    };

    setOrders((prev) => [...prev, newOrder]);
    setPrintOrder(newOrder);

    setTimeout(() => {
      window.print();
      // Clear ONLY the active cart key!
      setTableCarts((prev) => ({
        ...prev,
        [currentCartKey]: [],
      }));
      setPrintOrder(null);
      setShowMobileCart(false);
      showToast(`Bill #${newOrder.id} generated & printed!`, "success");
    }, 150);
  };

  // Reprint from history
  const handleReprintOrder = (order) => {
    setPrintOrder(order);
    showToast(`Reprinting Bill #${order.id}...`, "info");
    setTimeout(() => {
      window.print();
      setTimeout(() => {
        setPrintOrder(null);
      }, 500);
    }, 150);
  };

  // Total active items for the mobile floating bar
  const activeItemsCount = activeCart.reduce(
    (sum, item) => sum + (parseInt(item.quantity, 10) || 0),
    0,
  );
  const activeSubtotal = activeCart.reduce(
    (sum, item) =>
      sum +
      parsePrice(item.price) * (parseInt(item.quantity, 10) || 0),
    0,
  );

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans">
      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="bg-white border-b border-slate-200 px-4 sm:px-6 py-3 flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-xs">
          {/* Logo & Table/Cashier Selector */}
          <div className="flex items-center justify-between md:justify-start gap-3 sm:gap-5 flex-wrap">
            <h1 className="text-xl sm:text-2xl font-black tracking-tight flex items-center gap-2 text-orange-500 shrink-0">
              <ReceiptText size={26} /> Bill Plus
            </h1>

            {/* Table Dropdown */}
            <ModernDropdown
              value={selectedTableId}
              onChange={handleSelectTable}
              icon={UtensilsCrossed}
              iconColor="text-orange-500"
              options={tables.map((tbl) => {
                const hasItems = Object.keys(tableCarts).some(
                  (k) =>
                    k.startsWith(tbl.id) &&
                    tableCarts[k] &&
                    tableCarts[k].length > 0,
                );
                return {
                  value: tbl.id,
                  label: tbl.name,
                  hasDot: hasItems,
                };
              })}
              customAction={{
                label: "Custom Table...",
                onSelect: () => setShowConfigModal(true),
              }}
            />

            {/* Cashier Dropdown */}
            <ModernDropdown
              value={selectedCashier}
              onChange={setSelectedCashier}
              icon={User}
              iconColor="text-slate-600"
              options={cashiers.map((c) => ({
                value: c,
                label: c,
              }))}
              customAction={{
                label: "Custom Cashier...",
                onSelect: () => setShowConfigModal(true),
              }}
            />

            {/* Settings & Menu Buttons */}
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setShowMenuManager(true)}
                className="px-3 py-1.5 bg-orange-50 hover:bg-orange-100 text-orange-600 border border-orange-200 hover:border-orange-400 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-xs cursor-pointer"
                title="Manage Menu & Stock"
              >
                <MenuIcon size={14} className="text-orange-500" />
                <span className="hidden sm:inline">Menu</span>
              </button>

              <button
                type="button"
                onClick={() => setShowConfigModal(true)}
                className="p-1.5 text-slate-400 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
                title="Manage Tables, Cashiers & Charges"
              >
                <Settings2 size={16} />
              </button>
            </div>
          </div>

          {/* Right Header: History & Search */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={() => setShowHistory(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 text-slate-700 rounded-xl hover:bg-slate-200 transition-colors font-bold text-xs cursor-pointer"
              title="View past orders"
            >
              <Clock className="w-4 h-4 text-slate-500" />
              <span>History</span>
              {orders.length > 0 && (
                <span className="inline-flex items-center justify-center min-w-[16px] h-[16px] px-1 text-[10px] font-medium text-white bg-orange-500 rounded-full leading-none">
                  {orders.length}
                </span>
              )}
            </button>

            <div className="relative flex-1 sm:w-56 md:w-64">
              <Search className="absolute top-2 left-3 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                placeholder="Search food..."
                className="w-full pl-9 pr-3 py-1.5 bg-slate-100 border-none rounded-xl text-xs focus:bg-white focus:ring-1 focus:ring-slate-900 transition-all"
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </header>

        {/* Chair Selector Bar for Dine-In Tables (Point 2) */}
        {currentTable.type === "dine-in" && (
          <div className="bg-slate-100/90 border-b border-slate-200 px-4 sm:px-6 py-2 flex items-center gap-2 overflow-x-auto no-scrollbar">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider shrink-0 flex items-center gap-1.5">
              <Armchair size={13} className="text-orange-500" />
              <span>Chairs</span>
              <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[10px] font-bold text-white bg-orange-500 rounded-full leading-none shadow-xs">
                {currentTable.chairs}
              </span>
              <span className="text-slate-400">:</span>
            </span>

            {/* Whole Table Button - Hidden if any chair has active items (Real world scenario) */}
            {!hasAnyChairItems &&
              (() => {
                const allKey = getCartKey(currentTable.id, "All", "dine-in");
                const hasItems = tableCarts[allKey]?.length > 0;
                return (
                  <button
                    type="button"
                    onClick={() => setSelectedChair("All")}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition-all whitespace-nowrap cursor-pointer flex items-center gap-1 ${selectedChair === "All"
                      ? "bg-orange-500 text-white shadow-xs"
                      : "bg-white text-slate-700 border border-slate-200 hover:bg-orange-50 hover:text-orange-600 hover:border-orange-300"
                      }`}
                  >
                    Whole Table (All Chairs)
                    {hasItems && (
                      <span className="w-2 h-2 rounded-full bg-emerald-400 ml-0.5" />
                    )}
                  </button>
                );
              })()}

            {/* Individual Chair Buttons (1, 2, 3...) - Hidden if Whole Table has active items */}
            {!hasWholeTableItems &&
              Array.from({ length: currentTable.chairs || 4 }, (_, idx) => {
                const chairNum = (idx + 1).toString();
                const chairKey = getCartKey(currentTable.id, chairNum, "dine-in");
                const chairItemsCount = tableCarts[chairKey]?.reduce(
                  (sum, i) => sum + (parseInt(i.quantity, 10) || 0),
                  0,
                );

                return (
                  <button
                    key={chairNum}
                    type="button"
                    onClick={() => setSelectedChair(chairNum)}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${selectedChair === chairNum
                      ? "bg-orange-500 text-white shadow-xs"
                      : "bg-white text-slate-700 border border-slate-200 hover:bg-orange-50 hover:text-orange-600 hover:border-orange-300"
                      }`}
                  >
                    Chair {chairNum}
                    {chairItemsCount > 0 && (
                      <span
                        className={`text-[10px] px-1.5 rounded-full font-medium ${selectedChair === chairNum
                          ? "bg-white text-orange-600"
                          : "bg-orange-100 text-orange-700"
                          }`}
                      >
                        {chairItemsCount}
                      </span>
                    )}
                  </button>
                );
              })}
          </div>
        )}

        {/* Categories Bar */}
        <div className="px-4 sm:px-6 py-2.5 overflow-x-auto bg-white border-b border-slate-100 no-scrollbar">
          <div className="flex space-x-2">
            {categories.map((cat, index) => (
              <button
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${selectCategory === cat
                  ? "bg-orange-500 hover:bg-orange-600 text-white shadow-xs"
                  : "bg-slate-100 text-slate-700 hover:bg-orange-50 hover:text-orange-600"
                  }`}
                key={index}
                onClick={() => setSelectCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Menu Grid */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 pb-20 lg:pb-6">
          {filteredMenu.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 text-slate-400 text-center">
              <Search size={32} className="text-slate-300 mb-2" />
              <p className="font-semibold text-sm">No items found</p>
              <p className="text-xs text-slate-400 mt-1">
                Try searching for something else or reset category
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3.5 sm:gap-5">
              {filteredMenu.map((item) => (
                <Menu
                  key={item.id}
                  item={item}
                  onUpdate={updateCart}
                  onItemUnavailable={(name) =>
                    showToast(`"${name}" is currently SOLD OUT!`, "warning")
                  }
                />
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Floating Order Bar on Mobile & Tablet (< 1024px) (Point 5) */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 p-3 bg-white/95 backdrop-blur-md border-t border-slate-200 z-40 flex items-center justify-between shadow-lg">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-xl bg-orange-500 text-white flex items-center justify-center relative">
            <ShoppingBag size={20} />
            {activeItemsCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-slate-900 text-white text-[10px] w-5 h-5 rounded-full flex items-center justify-center font-bold border-2 border-white">
                {activeItemsCount}
              </span>
            )}
          </div>
          <div>
            <p className="text-xs font-bold text-slate-800">
              {currentTable.name}
              {currentTable.type === "dine-in" && selectedChair !== "All"
                ? ` (Chair ${selectedChair})`
                : ""}
            </p>
            <p className="text-[11px] text-slate-500">
              {activeItemsCount} items •{" "}
              <span className="font-bold text-emerald-700">
                ₹{activeSubtotal.toFixed(2)}
              </span>
            </p>
          </div>
        </div>

        <button
          onClick={() => setShowMobileCart(true)}
          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-sm active:scale-95 transition-all cursor-pointer"
        >
          View Order / Pay
        </button>
      </div>

      {/* Desktop Cart Sidebar (Fixed on right for >= 1024px) */}
      <aside className="hidden lg:block w-96 lg:w-[400px] shrink-0 h-full border-l border-slate-200">
        <CardSidebar
          cart={activeCart}
          table={currentTable.name}
          tableType={currentTable.type}
          chair={selectedChair}
          cashier={selectedCashier}
          chargesSettings={chargesSettings}
          onClear={onClear}
          onUpdate={updateCart}
          onSetQuantity={setItemQuantity}
          onRemove={removeFromCart}
          onPrintReceipt={handlePrintReceipt}
        />
      </aside>

      {/* Mobile Cart Drawer Overlay (< 1024px) */}
      {showMobileCart && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex justify-end"
          onClick={() => setShowMobileCart(false)}
        >
          <div
            className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <CardSidebar
              cart={activeCart}
              table={currentTable.name}
              tableType={currentTable.type}
              chair={selectedChair}
              cashier={selectedCashier}
              chargesSettings={chargesSettings}
              onClear={onClear}
              onUpdate={updateCart}
              onSetQuantity={setItemQuantity}
              onRemove={removeFromCart}
              onPrintReceipt={handlePrintReceipt}
              onCloseMobile={() => setShowMobileCart(false)}
            />
          </div>
        </div>
      )}

      {/* Printable Area for Thermal Print */}
      <div id="printable-area" className="hidden">
        <Receipt
          orderDetails={printOrder}
          cartItems={printOrder ? printOrder?.items : activeCart}
        />
      </div>

      {/* Order History Modal */}
      {showHistory && (
        <OrderHistory
          orders={orders}
          onHistoryClose={setShowHistory}
          onReprintOrder={handleReprintOrder}
        />
      )}

      {/* Menu Manager Modal (Point 4) */}
      {showMenuManager && (
        <MenuManagerModal
          menuList={menuList}
          onUpdateMenu={setMenuList}
          onClose={() => setShowMenuManager(false)}
        />
      )}

      {/* Manage Tables, Cashiers & Charges Modal */}
      {showConfigModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in duration-200 border border-slate-100 max-h-[90vh] flex flex-col">
            <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <div className="flex items-center gap-2">
                <Settings2 size={18} className="text-orange-500" />
                <h3 className="font-bold text-slate-800 text-sm sm:text-base">
                  Settings & Configurations
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowConfigModal(false)}
                className="rounded-full bg-white border border-slate-200 p-1.5 hover:bg-rose-50 hover:text-rose-500 transition-colors cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="p-4 sm:p-5 space-y-4 overflow-y-auto flex-2">
              {/* Table Management */}
              <div>
                <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700 mb-2">
                  <UtensilsCrossed size={14} className="text-orange-500" />
                  Manage Tables & Chairs:
                </label>
                <div className="flex flex-wrap gap-1.5 mb-2.5 max-h-28 overflow-y-auto p-1.5 bg-slate-50 rounded-xl border border-slate-200">
                  {tables.map((tbl) => (
                    <button
                      key={tbl.id}
                      type="button"
                      onClick={() => {
                        setSelectedTableId(tbl.id);
                        setSelectedChair("All");
                      }}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${selectedTableId === tbl.id
                        ? "bg-orange-500 hover:bg-orange-600 text-white shadow-xs"
                        : "bg-white text-slate-700 border border-slate-200 hover:bg-orange-50 hover:text-orange-600"
                        }`}
                    >
                      {tbl.name} {tbl.chairs > 0 ? `(${tbl.chairs} chairs)` : ""}
                    </button>
                  ))}
                </div>
                <form onSubmit={handleAddTable} className="flex gap-2">
                  <input
                    type="text"
                    required
                    value={newTableName}
                    onChange={(e) => setNewTableName(e.target.value)}
                    placeholder="Table Name (e.g. VIP #1, Balcony)"
                    className="flex-1 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-1 focus:ring-orange-500 focus:outline-none"
                  />
                  <input
                    type="number"
                    min="1"
                    max="30"
                    value={newTableChairs}
                    onChange={(e) => setNewTableChairs(e.target.value)}
                    placeholder="Chairs"
                    className="w-16 px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-center font-bold focus:ring-1 focus:ring-orange-500 focus:outline-none"
                    title="Number of chairs"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1.5 bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold rounded-xl transition-colors flex items-center gap-1 cursor-pointer shrink-0"
                  >
                    <Plus size={14} /> Add
                  </button>
                </form>
              </div>

              {/* Cashier Management */}
              <div>
                <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700 mb-2">
                  <User size={14} className="text-orange-500" />
                  Manage Cashiers / Staff:
                </label>
                <div className="flex flex-wrap gap-1.5 mb-2.5 max-h-24 overflow-y-auto p-1.5 bg-slate-50 rounded-xl border border-slate-200">
                  {cashiers.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setSelectedCashier(c)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${selectedCashier === c
                        ? "bg-orange-500 hover:bg-orange-600 text-white shadow-xs"
                        : "bg-white text-slate-700 border border-slate-200 hover:bg-orange-50 hover:text-orange-600"
                        }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
                <form onSubmit={handleAddCashier} className="flex gap-2">
                  <input
                    type="text"
                    required
                    value={newCashierInput}
                    onChange={(e) => setNewCashierInput(e.target.value)}
                    placeholder="Cashier Name (e.g. Anand, Counter 3)"
                    className="flex-1 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-1 focus:ring-orange-500 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1.5 bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold rounded-xl transition-colors flex items-center gap-1 cursor-pointer shrink-0"
                  >
                    <Plus size={14} /> Add
                  </button>
                </form>
              </div>

              {/* Default Extra Charges and GST Tax Configuration */}
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <label className="block text-xs font-bold text-slate-700 mb-2">
                  Tax (GST) & Default Common Charges (%):
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div>
                    <span className="text-slate-500 block mb-1">
                      GST / Tax Rate:
                    </span>
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        min="0"
                        max="30"
                        step="0.5"
                        value={
                          chargesSettings.gstPercent !== undefined
                            ? chargesSettings.gstPercent
                            : 5
                        }
                        onChange={(e) =>
                          setChargesSettings({
                            ...chargesSettings,
                            gstPercent:
                              e.target.value === ""
                                ? 0
                                : parseFloat(e.target.value) || 0,
                          })
                        }
                        className="w-full px-2.5 py-1 bg-white border border-slate-200 rounded-lg text-xs font-bold"
                      />
                      <span className="text-slate-500 font-bold">%</span>
                    </div>
                  </div>

                  <div>
                    <span className="text-slate-500 block mb-1">
                      Takeaway / Parcel:
                    </span>
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        min="0"
                        max="50"
                        value={chargesSettings.takeawayChargePercent}
                        onChange={(e) =>
                          setChargesSettings({
                            ...chargesSettings,
                            takeawayChargePercent:
                              parseFloat(e.target.value) || 0,
                          })
                        }
                        className="w-full px-2.5 py-1 bg-white border border-slate-200 rounded-lg text-xs font-bold"
                      />
                      <span className="text-slate-500 font-bold">%</span>
                    </div>
                  </div>

                  <div>
                    <span className="text-slate-500 block mb-1">
                      Delivery Charge:
                    </span>
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        min="0"
                        max="50"
                        value={chargesSettings.deliveryChargePercent}
                        onChange={(e) =>
                          setChargesSettings({
                            ...chargesSettings,
                            deliveryChargePercent:
                              parseFloat(e.target.value) || 0,
                          })
                        }
                        className="w-full px-2.5 py-1 bg-white border border-slate-200 rounded-lg text-xs font-bold"
                      />
                      <span className="text-slate-500 font-bold">%</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Developer & Portfolio Credits (Zero impact on POS main UI) */}
              <div className="pt-2 border-t border-slate-200">
                <div className="p-5 bg-gradient-to-r from-orange-500 via-orange-600 to-orange-700 rounded-2xl text-white shadow-orange-500/20 border border-orange-400/40 w-full">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-white/25">
                    <div>
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <span className="text-base font-medium text-white tracking-tight flex items-center gap-2">
                          <ReceiptText size={20} className="text-white" />
                          Bill Plus – Restaurant POS &amp; Billing System
                        </span>
                      </div>
                      <p className="text-xs text-orange-100 font-medium mt-1">
                        Enterprise Restaurant POS &amp; Offline Billing Solution
                      </p>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                      <a
                        href="https://sabareeshdev.vercel.app"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2 bg-white/95 hover:bg-white text-slate-800 hover:text-orange-600 text-xs font-bold rounded-xl border border-white/60 shadow-xs hover:shadow-md hover:shadow-black/25 hover:-translate-y-0.5 active:scale-95 transition-all duration-200 cursor-pointer"
                        title="Visit Developer Portfolio"
                      >
                        <svg className="w-4 h-4 text-orange-500 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                          <circle cx="12" cy="12" r="10" />
                          <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20M2 12h20" />
                        </svg>
                        <span>Portfolio</span>
                      </a>
                      <a
                        href="https://www.linkedin.com/in/sabareeshsoundharg/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2 bg-white/95 hover:bg-white text-slate-800 hover:text-orange-600 text-xs font-bold rounded-xl border border-white/60 shadow-xs hover:shadow-md hover:shadow-black/25 hover:-translate-y-0.5 active:scale-95 transition-all duration-200 cursor-pointer"
                        title="Connect on LinkedIn"
                      >
                        <svg className="w-4 h-4 fill-current text-orange-500 shrink-0" viewBox="0 0 24 24">
                          <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 10.9v8.37H9.2V10.9H6.46M7.83 6.2a1.6 1.6 0 1 0 0 3.2 1.6 1.6 0 0 0 0-3.2Z" />
                        </svg>
                        <span>LinkedIn</span>
                      </a>
                    </div>
                  </div>

                  <p className="text-xs text-white/95 mt-3.5 leading-relaxed font-normal">
                    Built with an offline architecture utilizing encrypted Local Storage, ensuring zero-latency persistence for table carts, dynamic menus, and transaction histories without requiring an external backend.
                  </p>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs text-orange-100 mt-3 pt-3 border-t border-white/20">
                    <span>
                      Architected &amp; Engineered by <strong className="text-white font-bold">Sabareesh</strong>
                    </span>
                    <span className="text-[11px] text-white/90 font-medium">Offline • Zero Latency Persistence</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-3 bg-slate-50 border-t border-slate-100 flex justify-between items-center text-xs">
              <span className="text-slate-500">
                Active: <span className="font-bold text-slate-800">{currentTable.name}</span> • <span className="font-bold text-slate-800">{selectedCashier}</span>
              </span>
              <button
                type="button"
                onClick={() => setShowConfigModal(false)}
                className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-xl text-xs transition-all shadow-xs cursor-pointer"
              >
                Save & Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: "", type: "info" })}
      />
    </div>
  );
};

export default App;
