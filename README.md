# Bill Plus - Restaurant POS & Billing System

**Bill Plus** is a modern, fast, and intuitive Point of Sale (POS) and billing application built for hotels, restaurants, cafes, and food courts. It streamlines front-of-house operations from table management and chair-level order splitting to instant thermal receipt generation.

---

## 🍽️ About the System

Bill Plus provides cashiers and restaurant staff with a high-velocity, touch-friendly interface to manage orders across different dining setups:

- **Table & Chair-Level Ordering**: Supports dine-in tables with seat-by-seat billing (Chair 1, Chair 2, etc.) or whole-table billing, as well as takeaway/parcel and delivery counters.
- **Smart Order Isolation**: If individual chairs have active items, the whole table view is safely protected to avoid billing collisions. If a whole table is being billed, chair buttons are hidden until settled.
- **Live Menu & Stock Management**: Mark dishes as "Sold Out" instantly during peak rush hours without removing them from the catalog. Easily add or edit dishes with custom prices and categories.
- **Fast Cart & Direct Quantity Input**: Cashiers can quickly tap dishes to add them or type exact quantities directly in the cart. Entering zero immediately clears the line item.
- **Flexible Bill Adjustments**: Optional parcel/delivery fees and discounts can be toggled on demand without unwanted defaults.
- **Dynamic GST / Tax Calculation**: Custom tax rates can be adjusted directly from settings and reflect across all bills and receipts.
- **Thermal Receipt Printing**: Generates clean, standard 80mm/58mm thermal receipts with restaurant header, GSTIN, table/chair details, and complete item breakdowns.
- **Order History & Reprints**: Records all finalized bills with searchable history and one-click reprint capabilities.
- **Encrypted Local Storage Persistence**: All menu catalogs, active table/chair carts, tax configurations, and transaction records are automatically obfuscated and encrypted before saving into browser Local Storage, ensuring complete data privacy with zero plain JSON structure exposed in DevTools.
- **Non-Blocking UI with Toasts**: Replaces jarring browser `alert()` dialogs with sleek, non-intrusive toast notifications that slide in and fade away automatically, keeping the cashier focused on billing.

---

## 👨‍💻 Developer & Credits

- **Architect & Engineer**: Sabareesh
- **Portfolio**: [https://sabareeshdev.vercel.app](https://sabareeshdev.vercel.app)
- **LinkedIn**: [https://www.linkedin.com/in/sabareeshsoundharg/](https://www.linkedin.com/in/sabareeshsoundharg/)