// Shared by Sidebar, Topbar and BottomBar: menu items, dummy user, and the icon.
const BASE = "/wallet-handler";

// DUMMY: will come from the logged-in user (API) later.
export const USER = { name: "Ahmed Khan", email: "handler@test.com" };

// `icon` is a stroke path for a 24x24 viewBox
export const MAIN_NAV = [
  {
    label: "Dashboard",
    href: `${BASE}/dashboard`,
    icon: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z",
  },
  {
    label: "KYC",
    href: `${BASE}/kyc`,
    icon: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3zM9 12l2 2 4-4",
  },
  {
    label: "Wallet",
    href: `${BASE}/wallet`,
    icon: "M4 7h15a1 1 0 011 1v10a1 1 0 01-1 1H5a2 2 0 01-2-2V6a2 2 0 012-2h12M16 13h.01",
  },
  {
    label: "Transactions",
    href: `${BASE}/transaction-ledger`,
    icon: "M7 4L3 8l4 4M3 8h14M17 12l4 4-4 4M21 16H7",
  },
  {
    label: "Requests",
    href: `${BASE}/requests`,
    icon: "M4 13l2-8h12l2 8M4 13v6h16v-6M4 13h5l1 2h4l1-2h5",
  },
];

// Settings is kept apart: on mobile it lives in the avatar menu, not the bottom bar
export const SETTINGS_NAV = {
  label: "Settings",
  href: `${BASE}/settings`,
  icon: "M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0M14 4v4M8 10v4M16 16v4",
};

export const NAV = [...MAIN_NAV, SETTINGS_NAV];

export const LOGIN_HREF = `${BASE}/login`;

export const isActive = (pathname, href) => pathname.startsWith(href);

export function PanelIcon({ path, className = "size-5" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d={path} />
    </svg>
  );
}
