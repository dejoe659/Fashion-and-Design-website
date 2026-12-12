import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { ensureSchema } from "@/lib/db";

const TABS = [
  ["/admin", "Orders & bookings"],
  ["/admin/services", "Services & prices"],
  ["/admin/gallery", "Gallery"],
  ["/admin/videos", "Videos"],
  ["/admin/reviews", "Reviews"],
  ["/admin/customers", "Customers"],
  ["/admin/settings", "Site settings"],
];

export default async function AdminLayout({ children }) {
  await requireAdmin();
  await ensureSchema();
  return (
    <>
      <div style={{ borderBottom: "1px solid var(--line)", background: "var(--panel)" }}>
        <div className="wrap links" style={{ padding: "12px 20px" }}>
          <strong className="gold">Admin</strong>
          {TABS.map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}
        </div>
      </div>
      {children}
    </>
  );
}
