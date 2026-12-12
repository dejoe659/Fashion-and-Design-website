import Link from "next/link";
import { findValidReset } from "@/lib/reset";
import { resetPassword } from "../../actions";

export const metadata = { title: "Choose a New Password" };

export default async function Reset({ params, searchParams }) {
  const { token } = await params;
  const { error } = await searchParams;
  let valid = null;
  try {
    valid = await findValidReset(token);
  } catch {}
  return (
    <section className="block">
      <div className="wrap" style={{ maxWidth: 480 }}>
        <h1 style={{ fontSize: "2.2rem" }}>Choose a new password</h1>
        {!valid ? (
          <>
            <p className="msg err">This reset link has expired or was already used.</p>
            <p><Link className="btn" href="/forgot-password">Request a new link</Link></p>
          </>
        ) : (
          <>
            {error && <p className="msg err">{error}</p>}
            <form className="f" action={resetPassword}>
              <input type="hidden" name="token" value={token} />
              <label>New password (min 6 characters)<input name="password" type="password" minLength={6} required autoComplete="new-password" /></label>
              <label>Repeat new password<input name="confirm" type="password" minLength={6} required autoComplete="new-password" /></label>
              <button className="btn" type="submit">Save new password</button>
            </form>
          </>
        )}
      </div>
    </section>
  );
}
