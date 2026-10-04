/**
 * Formats numeric values or string amounts safely into INR currency format.
 * Example: 110 -> "₹110.00"
 */
export const formatCurrency = (amount) => {
  const num = typeof amount === "number" ? amount : parseFloat(amount) || 0;
  return `₹${num.toFixed(2)}`;
};

/**
 * Safely parses any price representation (string with ₹, plain number, decimal string)
 * into a float number without slicing errors.
 * Example: "₹110.00" -> 110, "110" -> 110, 110 -> 110
 */
export const parsePrice = (price) => {
  if (typeof price === "number") return isNaN(price) ? 0 : price;
  if (!price) return 0;
  const cleaned = price.toString().replace(/[^0-9.]/g, "");
  const parsed = parseFloat(cleaned);
  return isNaN(parsed) ? 0 : parsed;
};

/**
 * Returns formatted date string in Indian locale (DD/MM/YYYY)
 */
export const getFormattedDate = (dateObj = new Date()) => {
  return dateObj.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
};

/**
 * Returns formatted 12-hour time string in Indian locale (hh:mm AM/PM)
 */
export const getFormattedTime = (dateObj = new Date()) => {
  return dateObj.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};
