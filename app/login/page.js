import Link from "next/link";
import { login } from "../actions";

export const metadata = { title: "Login" };

export default async function Login({ searchParams }) {
  const { error, ok } = await searchParams;
  return (
    <section className="block">
      <div className="wrap" style={{ maxWidth: 480 }}>
        <h1 style={{ fontSize: "2.2rem" }}>Welcome back</h1>
        {ok && <p className="msg ok">{ok}</p>}
        {error && <p className="msg err">{error}</p>}
        <form className="f" action={login}>
          <label>Email<input name="email" type="email" required autoComplete="email" /></label>
          <label>Password<input name="password" type="password" required autoComplete="current-password" /></label>
          <button className="btn" type="submit">Log in</button>
        </form>
        <p className="muted"><Link href="/forgot-password">Forgot your password?</Link></p>
        <p className="muted">New here? <Link href="/register">Create an account</Link></p>
      </div>
    </section>
  );
}
