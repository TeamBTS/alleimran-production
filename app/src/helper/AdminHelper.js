// Shared helpers for the super admin panel (no hooks, safe to use in server and client files)
export const LOW_BALANCE_LIMIT = 500; // dummy: will come from Settings later

export const formatPrice = (n) => `Rs. ${n?.toLocaleString("en-PK")}`;
export const initialOf = (name) => name?.trim().charAt(0).toUpperCase();

// One state per restaurant, worked out from its status and wallet balance
export const balanceState = (r) =>
  r.status === "suspended"
    ? "suspended"
    : r.balance <= 0
      ? "out"
      : r.balance < LOW_BALANCE_LIMIT
        ? "low"
        : "active";

export const STATE_LABEL = {
  active: "Active",
  low: "Low balance",
  out: "Out of balance",
  suspended: "Suspended",
};
