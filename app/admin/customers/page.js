import { requireAdmin } from "@/lib/auth";
import { sql } from "@/lib/db";
import { toWaNumber } from "@/lib/settings";
import ConfirmButton from "@/components/ConfirmButton";
import { setRole, deleteCustomer, adminResetLink } from "../actions";

export const metadata = { title: "Admin: Customers" };

export default async function AdminCustomers({ searchParams }) {
  const me = await requireAdmin();
  const { link, uid } = await searchParams;
  const users = await sql`
    SELECT u.*, (SELECT count(*) FROM orders o WHERE o.user_id = u.id) AS order_count
    FROM users u ORDER BY u.created_at DESC`;
  return (
    <section className="block">
      <div className="wrap">
        <h1 style={{ fontSize: "clamp(2rem,5vw,3rem)" }}>Customers</h1>
        <p className="muted">Make someone an admin (for example an assistant) so they can manage orders. Deleting a customer also deletes their orders.</p>
        {link && (() => {
          const who = users.find((u) => String(u.id) === String(uid));
          return (
            <div className="msg ok" style={{ marginTop: 16, wordBreak: "break-all" }}>
              <strong>Password reset link{who ? ` for ${who.name}` : ""}</strong> (works once, lasts 60 minutes):
              <p><code>{link}</code></p>
              {who?.phone && (
                <a className="btn small" target="_blank" rel="noopener noreferrer"
                  href={`https://wa.me/${toWaNumber(who.phone)}?text=${encodeURIComponent(`Hello ${who.name}, use this link to set a new password for Peezy Empire: ${link}`)}`}>
                  Send on WhatsApp
                </a>
              )}
            </div>
          );
        })()}
        <div className="tablewrap card" style={{ marginTop: 20 }}>
          <table>
            <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Orders</th><th>Joined</th><th>Role</th><th></th></tr></thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td>
                    {u.phone ? <a href={`https://wa.me/${toWaNumber(u.phone)}`} target="_blank" rel="noopener noreferrer">{u.phone}</a> : "-"}
                  </td>
                  <td>{u.order_count}</td>
                  <td>{new Date(u.created_at).toDateString()}</td>
                  <td>
                    {u.id === me.id ? <span className="badge">admin (you)</span> : (
                      <form action={setRole}>
                        <input type="hidden" name="id" value={u.id} />
                        <select name="role" defaultValue={u.role}>
                          <option value="customer">customer</option>
                          <option value="admin">admin</option>
                        </select>{" "}
                        <button className="btn small" type="submit">Save</button>
                      </form>
                    )}
                  </td>
                  <td style={{ whiteSpace: "nowrap" }}>
                    <form action={adminResetLink} style={{ display: "inline" }}>
                      <input type="hidden" name="id" value={u.id} />
                      <button className="btn ghost small" type="submit">Reset password link</button>
                    </form>{" "}
                    {u.id !== me.id && (
                      <form action={deleteCustomer} style={{ display: "inline" }}>
                        <input type="hidden" name="id" value={u.id} />
                        <ConfirmButton className="btn danger small" type="submit" message={`Delete ${u.name} and all their orders?`}>Delete</ConfirmButton>
                      </form>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
