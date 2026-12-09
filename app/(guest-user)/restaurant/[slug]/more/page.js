"use client";

import { useContext, useEffect, useState } from "react";
import { LogOut } from "lucide-react";
import axios from "axios";
import Icon from "../../../../src/components/customer/home/Icon";
import MoreHeader from "../../../../src/components/customer/profile/MoreHeader";
import MoreSection from "../../../../src/components/customer/profile/MoreSection";
import MoreRow from "../../../../src/components/customer/profile/MoreRow";
import { useParams, useSearchParams, useRouter } from "next/navigation";
import AppContext from "../../../../appcontext/AppContext";

export default function MorePage() {
  const { baseUrl, customerToken } = useContext(AppContext);
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();

  const [customer, setCustomer] = useState(null);

  const slug = params.slug;
  const table = searchParams.get("table");

  const getUrl = (path = "") => {
    return `/restaurant/${slug}${path ? `/${path}` : ""}${
      table ? `?table=${encodeURIComponent(table)}` : ""
    }`;
  };

  useEffect(() => {
    if (!customerToken) return;

    axios
      .get(`${baseUrl}/customer/profile`, {
        headers: {
          Authorization: `Bearer ${customerToken}`,
          Accept: "application/json",
        },
      })
      .then((res) => setCustomer(res.data.customer))
      .catch((e) => {
        console.log("MORE PAGE ERROR:", e.response?.data || e);
        if (e.response?.status === 401) router.replace(getUrl("login"));
      });
  }, [baseUrl, customerToken]);

  const MENU = [
    { label: "Home", icon: "home", href: getUrl() },
    { label: "Deals", icon: "tag", href: getUrl("deals") },
    { label: "My picks", icon: "heart", href: getUrl("my-picks") },
    { label: "My orders", icon: "bag", href: getUrl("orders") },
    { label: "Wallet", icon: "coin", href: getUrl("wallet") },
  ];

  const OTHER = [{ label: "Profile", icon: "user", href: getUrl("profile") }];

  const handleLogout = () => {
    if (!window.confirm("Do you want to log out?")) return;

    ["customerToken", "authToken", "authRole", "authUser"].forEach((k) =>
      localStorage.removeItem(k),
    );

    router.push(getUrl("login"));
  };

  return (
    <div className="min-h-screen w-full bg-beige pb-28 lg:pb-10">
      <MoreHeader
        email={customer?.email || ""}
        balance={Number(customer?.cashback || 0)}
        backHref={getUrl()}
      />

      <main className="mx-auto w-full max-w-xl space-y-6 px-4 pt-2">
        <MoreSection title="Menu">
          {MENU.map((l) => (
            <MoreRow
              key={l.label}
              href={l.href}
              label={l.label}
              icon={<Icon name={l.icon} className="size-5" />}
            />
          ))}
        </MoreSection>

        <MoreSection title="Other">
          {OTHER.map((l) => (
            <MoreRow
              key={l.label}
              href={l.href}
              label={l.label}
              icon={<Icon name={l.icon} className="size-5" />}
            />
          ))}

          <MoreRow
            danger
            label="Log out"
            icon={<LogOut className="size-5" strokeWidth={1.8} />}
            onClick={handleLogout}
          />
        </MoreSection>
      </main>
    </div>
  );
}
