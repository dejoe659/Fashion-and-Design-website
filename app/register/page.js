import Link from "next/link";
import { register } from "../actions";

export const metadata = { title: "Create Account" };

export default async function Register({ searchParams }) {
  const { error } = await searchParams;
  return (
    <section className="block">
      <div className="wrap" style={{ maxWidth: 480 }}>
        <h1 style={{ fontSize: "2.2rem" }}>Join the Empire</h1>
        {error && <p className="msg err">{error}</p>}
        <form className="f" action={register}>
          <label>Full name<input name="name" required autoComplete="name" /></label>
          <label>Email<input name="email" type="email" required autoComplete="email" /></label>
          <label>Phone / WhatsApp<input name="phone" type="tel" autoComplete="tel" /></label>
          <label>Password (min 6 characters)<input name="password" type="password" minLength={6} required autoComplete="new-password" /></label>
          <button className="btn" type="submit">Create account</button>
        </form>
        <p className="muted">Already registered? <Link href="/login">Log in</Link></p>
      </div>
    </section>
  );
}
