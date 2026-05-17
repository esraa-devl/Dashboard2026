export const ORDER_STATUSES = [
  "ORDER_PLACED",
  "PACKAGING",
  "ON_THE_ROAD",
  "DELIVERED",
  "CANCELLED",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

const LABELS: Record<string, string> = {
  ORDER_PLACED: "Order Placed",
  PACKAGING: "Packaging",
  ON_THE_ROAD: "On the Road",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
  // legacy fallbacks
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  SHIPPED: "Shipped",
};

export function orderStatusLabel(s?: string | null) {
  if (!s) return "—";
  return LABELS[s] ?? s;
}

export function orderStatusToneClass(s?: string | null) {
  switch (s) {
    case "DELIVERED":
      return "bg-green-100 text-green-800 border-green-300";
    case "CANCELLED":
      return "bg-red-100 text-red-800 border-red-300";
    case "ON_THE_ROAD":
    case "SHIPPED":
      return "bg-blue-100 text-blue-800 border-blue-300";
    case "PACKAGING":
    case "CONFIRMED":
      return "bg-amber-100 text-amber-800 border-amber-300";
    case "ORDER_PLACED":
    case "PENDING":
    default:
      return "bg-gray-100 text-gray-800 border-gray-300";
  }
}
