import "./globals.css";
import Link from "next/link";
import { SITE, waLink } from "@/lib/site";
import { getUser } from "@/lib/auth";
import { logout } from "./actions";

export const metadata = {
  title: { default: "Peezy Empire | Tailoring & Fashion in Nsukka", template: "%s | Peezy Empire" },
  description:
    "Peezy Empire: sharp, affordable, premium tailoring for men, women and children in Nsukka, Enugu State. Custom outfits, native wear, wedding and owambe styles.",
};

export default async function RootLayout({ children }) {
  let user = null;
  try {
    user = await getUser();
  } catch {}

  return (
    <html lang="en">
      <body>
        <header className="nav">
          <div className="wrap">
            <Link href="/" className="brand">PEEZY EMPIRE</Link>
            <nav className="links">
              <Link href="/about">About</Link>
              <Link href="/services">Services</Link>
              <Link href="/gallery">Gallery</Link>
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
            </nav>
          </div>
        </header>

        <main>{children}</main>

        <a className="wa-float" href={waLink()} target="_blank" rel="noopener noreferrer">WhatsApp us</a>

        <footer>
          <div className="wrap cols">
            <div>
              <div className="brand">PEEZY EMPIRE</div>
              <p>One Empire, For Men, Women &amp; Children.</p>
            </div>
            <div>
              <strong>Visit / Call</strong>
              <p>
                {SITE.address}<br />
                {SITE.phones.map((p) => (
                  <span key={p}><a href={`tel:${p}`}>{p}</a><br /></span>
                ))}
                <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
              </p>
            </div>
            <div>
              <strong>Follow us</strong>
              <p>
                <a href={SITE.instagram.url} target="_blank" rel="noopener noreferrer">Instagram: {SITE.instagram.handle}</a><br />
                <a href={SITE.facebook.url} target="_blank" rel="noopener noreferrer">Facebook: {SITE.facebook.handle}</a><br />
                <a href={SITE.tiktok.url} target="_blank" rel="noopener noreferrer">TikTok: {SITE.tiktok.handle}</a>
              </p>
            </div>
          </div>
          <div className="wrap" style={{ marginTop: 24 }}>© {new Date().getFullYear()} Peezy Empire. All rights reserved.</div>
        </footer>
      </body>
    </html>
  );
}
