import "./globals.css";
import Link from "next/link";
import { getSettings, wa } from "@/lib/settings";
import { getUser } from "@/lib/auth";
import { logout } from "./actions";
import MobileNav from "@/components/MobileNav";
import PwaClient from "@/components/PwaClient";

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0b0b0d",
};

export const metadata = {
  applicationName: "Peezy Empire",
  appleWebApp: { capable: true, title: "Peezy Empire", statusBarStyle: "black-translucent" },
  icons: { icon: "/icon-192.png", apple: "/apple-touch-icon.png" },
  formatDetection: { telephone: false },
  title: { default: "Peezy Empire | Tailoring & Fashion in Nsukka", template: "%s | Peezy Empire" },
  description:
    "Peezy Empire: sharp, affordable, premium tailoring for men, women and children in Nsukka, Enugu State. Custom outfits, native wear, wedding and owambe styles.",
};

export default async function RootLayout({ children }) {
  const s = await getSettings();
  let user = null;
  try {
    user = await getUser();
  } catch {}

  return (
    <html lang="en">
      <body>
        <a className="skip" href="#content">Skip to content</a>
        <header className="nav">
          <div className="wrap">
            <Link href="/" className="brand" style={{ display: "flex", alignItems: "center", gap: 10 }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={s.logo_url} alt={s.name} style={{ height: 44, width: "auto", borderRadius: 4 }} />
              <span>{String(s.name).toUpperCase()}</span>
            </Link>
            <MobileNav>
              <Link href="/about">About</Link>
              <Link href="/services">Services</Link>
              <Link href="/gallery">Gallery</Link>
              <Link href="/videos">Videos</Link>
              <Link href="/reviews">Reviews</Link>
              <Link href="/book">Book Measurement</Link>
              <Link href="/track">Track Order</Link>
              {user ? (
                <>
                  {user.role === "admin" && <Link href="/admin">Admin</Link>}
                  <Link href="/account">My Account</Link>
                  <form action={logout}><button className="btn ghost small" type="submit">Logout</button></form>
                </>
              ) : (
                <Link className="btn small" href="/login">Login</Link>
              )}
            </MobileNav>
          </div>
        </header>

        <main id="content">{children}</main>
        <PwaClient />

        <a className="wa-float" href={wa(s)} target="_blank" rel="noopener noreferrer">WhatsApp us</a>

        <footer>
          <div className="wrap cols">
            <div>
              <div className="brand">{String(s.name).toUpperCase()}</div>
              <p>{s.taglineList[s.taglineList.length - 1] ?? "One Empire, For Men, Women & Children."}</p>
            </div>
            <div>
              <strong>Visit / Call</strong>
              <p>
                {s.address}<br />
                {s.phones.map((p) => (
                  <span key={p}><a href={`tel:${p}`}>{p}</a><br /></span>
                ))}
                <a href={`mailto:${s.email}`}>{s.email}</a>
              </p>
            </div>
            <div>
              <strong>Follow us</strong>
              <p>
                <a href={s.instagram_url} target="_blank" rel="noopener noreferrer">Instagram: {s.instagram_handle}</a><br />
                <a href={s.facebook_url} target="_blank" rel="noopener noreferrer">Facebook: {s.facebook_handle}</a><br />
                <a href={s.tiktok_url} target="_blank" rel="noopener noreferrer">TikTok: {s.tiktok_handle}</a>
              </p>
            </div>
          </div>
          <div className="wrap" style={{ marginTop: 24 }}>© {new Date().getFullYear()} {s.name}. All rights reserved.</div>
        </footer>
      </body>
    </html>
  );
}
