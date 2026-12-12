import Link from "next/link";
import { requestReset } from "../actions";
import { getSettings, wa } from "@/lib/settings";

export const metadata = { title: "Forgot Password" };

export default async function Forgot({ searchParams }) {
  const { sent, expired } = await searchParams;
  const s = await getSettings();
  return (
    <section className="block">
      <div className="wrap" style={{ maxWidth: 480 }}>
        <h1 style={{ fontSize: "2.2rem" }}>Forgot your password?</h1>
        {expired && <p className="msg err">That reset link has expired or was already used. Request a new one below.</p>}
        {sent ? (
          <div className="msg ok">
            <p style={{ margin: 0 }}>
              If that email has an account, we have sent a reset link. It works once and lasts 60 minutes. Check your spam folder too.
            </p>
            <p style={{ marginBottom: 0 }}>
              No email? <a href={wa(s, "Hello, I forgot my password and need a reset link.")} target="_blank" rel="noopener noreferrer">Message us on WhatsApp</a> and we will send you a reset link.
            </p>
          </div>
        ) : (
          <>
            <p className="muted">Enter the email you registered with and we will send you a link to choose a new password.</p>
            <form className="f" action={requestReset}>
              <label>Email<input name="email" type="email" required autoComplete="email" /></label>
              <button className="btn" type="submit">Send reset link</button>
            </form>
          </>
        )}
        <p className="muted" style={{ marginTop: 20 }}><Link href="/login">Back to login</Link></p>
      </div>
    </section>
  );
}
