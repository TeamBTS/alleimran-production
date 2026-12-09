import Logo from "./Logo";
import HeaderActions from "./HeaderActions";

// Mobile / tablet top bar: [logo]  ......  [bell cart]
// <header> wrapper (sticky etc.) page mein hai.
export default function MobileTopbar({ notifs, cartCount }) {
  return (
    <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:hidden">
      <Logo />
      <HeaderActions notifs={notifs} cartCount={cartCount} />
    </div>
  );
}