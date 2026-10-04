import React, { useState } from "react";
import {
  Check,
  Edit2,
  Image as ImageIcon,
  Plus,
  Power,
  Search,
  Trash2,
  Utensils,
  X,
} from "lucide-react";

const MenuManagerModal = ({
  menuList = [],
  onUpdateMenu,
  onClose,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCat, setSelectedCat] = useState("All");
  const [editingItem, setEditingItem] = useState(null); // null or item object
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [isCustomCategory, setIsCustomCategory] = useState(false);

  // Dynamic categories extracted from existing menu items
  const dynamicCategories = [
    ...new Set(menuList.map((item) => item.category).filter(Boolean)),
  ];
  const allCategories =
    dynamicCategories.length > 0
      ? dynamicCategories
      : ["Main Course", "Starter", "Dessert", "Drink"];

  // Form states for Add / Edit
  const [formData, setFormData] = useState({
    name: "",
    price: "",
    category: allCategories[0] || "Main Course",
    image: "",
    isAvailable: true,
  });

  const filterCategories = [
    "All",
    ...new Set(menuList.map((item) => item.category)),
  ];

  const filteredItems = menuList.filter((item) => {
    const matchCat = selectedCat === "All" || item.category === selectedCat;
    const matchSearch = item.name
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    return matchCat && matchSearch;
  });

  // Toggle In Stock / Sold Out
  const handleToggleStock = (id) => {
    const updated = menuList.map((item) =>
      item.id === id ? { ...item, isAvailable: !item.isAvailable } : item,
    );
    onUpdateMenu(updated);
  };

  // Start Editing
  const startEdit = (item) => {
    setEditingItem(item);
    setIsAddingNew(false);
    setIsCustomCategory(false);
    setFormData({
      name: item.name,
      price: item.price.startsWith("₹") ? item.price : `₹${item.price}`,
      category: item.category || allCategories[0],
      image: item.image || "",
      isAvailable: item.isAvailable !== false,
    });
  };

  // Start Adding
  const startAdd = () => {
    setIsAddingNew(true);
    setEditingItem(null);
    setIsCustomCategory(false);
    setFormData({
      name: "",
      price: "₹",
      category: allCategories[0] || "Main Course",
      image: "",
      isAvailable: true,
    });
  };

  // Cancel Form
  const cancelForm = () => {
    setIsAddingNew(false);
    setEditingItem(null);
    setIsCustomCategory(false);
  };

  // Save Add / Edit
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    let formattedPrice = formData.price.trim();
    if (!formattedPrice.startsWith("₹")) {
      formattedPrice = `₹${formattedPrice}`;
    }

    const assignedCategory =
      formData.category?.trim() || allCategories[0] || "Main Course";

    const defaultImage =
      "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=500&q=80";

    if (editingItem) {
      // Update existing
      const updated = menuList.map((item) =>
        item.id === editingItem.id
          ? {
              ...item,
              name: formData.name.trim(),
              price: formattedPrice,
              category: assignedCategory,
              image: formData.image.trim() || item.image || defaultImage,
              isAvailable: formData.isAvailable,
            }
          : item,
      );
      onUpdateMenu(updated);
    } else {
      // Add new
      const newItem = {
        id: Date.now(),
        name: formData.name.trim(),
        price: formattedPrice,
        category: assignedCategory,
        image: formData.image.trim() || defaultImage,
        isAvailable: formData.isAvailable,
      };
      onUpdateMenu([newItem, ...menuList]);
    }

    cancelForm();
  };

  // Delete Item
  const handleDelete = (id, name) => {
    if (window.confirm(`Delete "${name}" from menu?`)) {
      const updated = menuList.filter((item) => item.id !== id);
      onUpdateMenu(updated);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-3 sm:p-5">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden border border-slate-100 animate-in fade-in zoom-in duration-200">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-orange-100 text-orange-600 rounded-xl">
              <Utensils size={20} />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-800">
                Menu Management
              </h2>
              <p className="text-xs text-slate-400">
                {menuList.length} total dishes • Toggle stock, add & edit items
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {!isAddingNew && !editingItem && (
              <button
                type="button"
                onClick={startAdd}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer"
              >
                <Plus size={15} /> Add Dish
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-full bg-white border border-slate-200 hover:bg-rose-50 hover:text-rose-500 transition-colors cursor-pointer"
              title="Close modal"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Add / Edit Form Panel */}
        {(isAddingNew || editingItem) && (
          <form
            onSubmit={handleSubmit}
            className="p-4 bg-orange-50/60 border-b border-orange-100 space-y-3 animate-in slide-in-from-top-2 duration-150 relative"
          >
            {/* Top row with Title and single 'X' cancel mark */}
            <div className="flex justify-between items-center pb-1 border-b border-orange-200/60">
              <h3 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                {editingItem ? (
                  <>
                    <Edit2 size={14} className="text-orange-600" />
                    Edit Dish: <span className="text-orange-600">{editingItem.name}</span>
                  </>
                ) : (
                  <>
                    <Plus size={14} className="text-orange-600" />
                    Add New Dish
                  </>
                )}
              </h3>
              {/* Single 'X' mark to close/cancel the edit form */}
              <button
                type="button"
                onClick={cancelForm}
                className="p-1 rounded-full text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                title="Cancel & Close"
              >
                <X size={16} />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
              {/* Dish Name */}
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Dish Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Paneer Butter Masala"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-medium focus:ring-1 focus:ring-orange-500 focus:outline-none"
                />
              </div>

              {/* Price */}
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Price * (e.g. ₹120.00)
                </label>
                <input
                  type="text"
                  required
                  placeholder="₹120.00"
                  value={formData.price}
                  onChange={(e) =>
                    setFormData({ ...formData, price: e.target.value })
                  }
                  className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-medium focus:ring-1 focus:ring-orange-500 focus:outline-none"
                />
              </div>

              {/* Dynamic Category Selector */}
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-xs font-semibold text-slate-600">
                    Category *
                  </label>
                  {isCustomCategory && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsCustomCategory(false);
                        setFormData((prev) => ({
                          ...prev,
                          category: allCategories[0] || "Main Course",
                        }));
                      }}
                      className="text-[10px] text-orange-600 hover:underline cursor-pointer font-medium"
                    >
                      Existing list
                    </button>
                  )}
                </div>

                {!isCustomCategory ? (
                  <select
                    value={formData.category}
                    onChange={(e) => {
                      if (e.target.value === "__add_new_category__") {
                        setIsCustomCategory(true);
                        setFormData((prev) => ({ ...prev, category: "" }));
                      } else {
                        setFormData((prev) => ({
                          ...prev,
                          category: e.target.value,
                        }));
                      }
                    }}
                    className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-800 focus:ring-1 focus:ring-orange-500 focus:outline-none cursor-pointer"
                  >
                    {allCategories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                    <option value="__add_new_category__">
                      + Add New Category...
                    </option>
                  </select>
                ) : (
                  <div className="relative">
                    <input
                      type="text"
                      required
                      placeholder="Type new category..."
                      value={formData.category}
                      onChange={(e) =>
                        setFormData({ ...formData, category: e.target.value })
                      }
                      className="w-full px-3 py-1.5 bg-white border border-orange-300 rounded-lg text-xs font-semibold text-slate-800 focus:ring-1 focus:ring-orange-500 focus:outline-none"
                      autoFocus
                    />
                  </div>
                )}
              </div>

              {/* Image URL */}
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Image URL (optional)
                </label>
                <input
                  type="url"
                  placeholder="https://..."
                  value={formData.image}
                  onChange={(e) =>
                    setFormData({ ...formData, image: e.target.value })
                  }
                  className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-medium focus:ring-1 focus:ring-orange-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Bottom action row: only the submit button (redundant cancel removed) */}
            <div className="flex justify-end pt-1">
              <button
                type="submit"
                className="px-4 py-1.5 bg-orange-500 hover:bg-orange-600 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer"
              >
                <Check size={14} /> {editingItem ? "Update Dish" : "Save Dish"}
              </button>
            </div>
          </form>
        )}

        {/* Search & Category Filter Bar */}
        <div className="p-3 sm:px-5 sm:py-3 border-b border-slate-100 flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center justify-between bg-white">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute top-2.5 left-3 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search dishes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-1 focus:ring-slate-900 focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 sm:pb-0">
            {filterCategories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCat(cat)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                  selectedCat === cat
                    ? "bg-slate-900 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Menu Items Table / List */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-5">
          {filteredItems.length === 0 ? (
            <div className="text-center py-12 text-slate-400 text-xs">
              No dishes found matching your search
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {filteredItems.map((item) => {
                const isAvailable = item.isAvailable !== false;
                return (
                  <div
                    key={item.id}
                    className={`flex items-center justify-between p-3 rounded-xl border transition-all ${
                      isAvailable
                        ? "bg-white border-slate-200 hover:border-slate-300"
                        : "bg-slate-50/80 border-slate-200 opacity-75"
                    }`}
                  >
                    {/* Image & Info */}
                    <div className="flex items-center gap-3 min-w-0 flex-1 pr-2">
                      <div className="w-12 h-12 rounded-lg bg-slate-100 overflow-hidden shrink-0 border border-slate-200 relative">
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.name}
                            className={`w-full h-full object-cover ${
                              !isAvailable ? "grayscale" : ""
                            }`}
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-slate-300">
                            <ImageIcon size={18} />
                          </div>
                        )}
                        {!isAvailable && (
                          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                            <span className="text-[9px] font-black text-white uppercase tracking-tighter">
                              Out
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-slate-800 text-xs truncate">
                            {item.name}
                          </h4>
                          <span
                            className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold shrink-0 ${
                              isAvailable
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                : "bg-rose-50 text-rose-600 border border-rose-200"
                            }`}
                          >
                            {isAvailable ? "In Stock" : "Sold Out"}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          {item.category} •{" "}
                          <span className="font-semibold text-slate-700">
                            {item.price}
                          </span>
                        </p>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center gap-1.5 shrink-0">
                      {/* Stock Toggle Button */}
                      <button
                        type="button"
                        onClick={() => handleToggleStock(item.id)}
                        className={`px-2 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer flex items-center gap-1 ${
                          isAvailable
                            ? "bg-rose-50 text-rose-600 hover:bg-rose-100"
                            : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                        }`}
                        title={
                          isAvailable
                            ? "Mark as Out of Stock"
                            : "Mark as In Stock"
                        }
                      >
                        <Power size={12} />
                        {isAvailable ? "Mark Out" : "Enable"}
                      </button>

                      {/* Edit Button */}
                      <button
                        type="button"
                        onClick={() => startEdit(item)}
                        className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors cursor-pointer"
                        title="Edit dish"
                      >
                        <Edit2 size={13} />
                      </button>

                      {/* Delete Button */}
                      <button
                        type="button"
                        onClick={() => handleDelete(item.id, item.name)}
                        className="p-1.5 rounded-lg bg-slate-100 hover:bg-rose-50 hover:text-rose-600 text-slate-400 transition-colors cursor-pointer"
                        title="Delete dish"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-3 bg-slate-50 border-t border-slate-100 flex justify-between items-center text-xs text-slate-500">
          <span>
            Active: {filteredItems.filter((i) => i.isAvailable !== false).length}{" "}
            available,{" "}
            {filteredItems.filter((i) => i.isAvailable === false).length} sold out
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl transition-colors cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};

export default MenuManagerModal;
